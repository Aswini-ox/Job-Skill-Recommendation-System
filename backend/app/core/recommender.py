import os
import json
import time
import joblib
import pandas as pd
import numpy as np
from typing import List, Dict, Any, Optional, Set
from difflib import SequenceMatcher

from app.core.vectorizer import JobVectorizer, MODELS_DIR, VECTORIZER_PATH, MATRIX_PATH
from app.core.skill_extractor import extract_skills, SKILLS_VOCABULARY

METADATA_PARQUET_PATH = os.path.join(MODELS_DIR, "job_metadata.parquet")
METADATA_JOBLIB_PATH = os.path.join(MODELS_DIR, "job_metadata.joblib")

class RecommendationEngine:
    """
    High-performance hybrid job recommendation and skill gap analysis engine.
    Uses two-stage retrieval (vector dot-product candidate selection + fine-grained scoring)
    to achieve sub-30ms response times over 134k+ jobs.
    """
    def __init__(self):
        self.vectorizer: Optional[JobVectorizer] = None
        self.tfidf_matrix = None
        self.metadata_df: Optional[pd.DataFrame] = None
        self.is_loaded = False

    def load(self):
        """Loads models and metadata into memory."""
        if self.is_loaded:
            return
            
        print("Loading RecommendationEngine artifacts...")
        t0 = time.time()
        self.vectorizer = JobVectorizer.load(VECTORIZER_PATH)
        self.tfidf_matrix = joblib.load(MATRIX_PATH)
        
        if os.path.exists(METADATA_PARQUET_PATH):
            self.metadata_df = pd.read_parquet(METADATA_PARQUET_PATH)
        elif os.path.exists(METADATA_JOBLIB_PATH):
            self.metadata_df = joblib.load(METADATA_JOBLIB_PATH)
        else:
            raise FileNotFoundError("Job metadata file not found. Run train_vectorizer.py first.")
            
        # Parse skills_extracted if stored as json string
        if isinstance(self.metadata_df['skills_extracted'].iloc[0], str):
            self.metadata_df['skills_list'] = self.metadata_df['skills_extracted'].apply(
                lambda x: json.loads(x) if isinstance(x, str) and x.startswith('[') else []
            )
        else:
            self.metadata_df['skills_list'] = self.metadata_df['skills_extracted']
            
        # Pre-cache lowercased columns for rapid filtering
        self.metadata_df['industry_lower'] = self.metadata_df['industry'].fillna('').str.lower()
        self.metadata_df['work_type_lower'] = self.metadata_df['work_type'].fillna('').str.lower()
        self.metadata_df['exp_level_lower'] = self.metadata_df['experience_level'].fillna('').str.lower()
        self.metadata_df['title_lower'] = self.metadata_df['title'].fillna('').str.lower()
        self.metadata_df['location_lower'] = self.metadata_df['location'].fillna('').str.lower()
        
        self.is_loaded = True
        print(f"RecommendationEngine loaded {len(self.metadata_df):,} jobs in {time.time() - t0:.2f}s.")

    def recommend(
        self,
        user_skills: List[str],
        user_experience: str = "Mid",
        target_role: str = "",
        resume_text: str = "",
        preferred_work_type: Optional[str] = None,
        industry_filter: Optional[str] = None,
        location_filter: Optional[str] = None,
        top_n: int = 20,
        weights: Optional[Dict[str, float]] = None,
        candidate_pool_size: int = 1500
    ) -> Dict[str, Any]:
        """
        Generates top-N personalized job recommendations with match breakdown and skill gap analysis.
        """
        if not self.is_loaded:
            self.load()
            
        t_start = time.time()
        
        # Default hybrid weights
        default_weights = {'tfidf': 0.40, 'skill': 0.35, 'title': 0.15, 'preference': 0.10}
        w = {**default_weights, **(weights or {})}
        
        # 1. Normalize user skills and extract from resume if provided
        user_skill_set: Set[str] = set()
        for s in user_skills:
            s_clean = s.strip()
            if s_clean:
                user_skill_set.add(s_clean)
                
        if resume_text:
            extracted_from_resume = extract_skills(resume_text)
            user_skill_set.update(extracted_from_resume)
            
        canonical_user_skills = sorted(list(user_skill_set))
        user_skills_lower = {s.lower() for s in user_skill_set}
        
        # 2. Construct user query representation and vector
        user_query_parts = []
        if target_role:
            user_query_parts.append(target_role)
            user_query_parts.append(target_role) # Boost target role tokens
        if canonical_user_skills:
            user_query_parts.append(" ".join(canonical_user_skills))
        if resume_text:
            user_query_parts.append(resume_text[:2000])
            
        user_query_text = " ".join(user_query_parts).strip()
        if not user_query_text:
            user_query_text = "software engineer developer python java"
            
        user_vector = self.vectorizer.transform([user_query_text])
        
        # 3. Vectorized TF-IDF Cosine Similarity (sparse dot product in ~5ms)
        tfidf_scores = self.tfidf_matrix.dot(user_vector.T).toarray().ravel()
        max_tfidf = tfidf_scores.max()
        if max_tfidf > 0:
            tfidf_scores = tfidf_scores / max_tfidf
            
        n_jobs = len(self.metadata_df)
        
        # 4. Fast Vectorized Filtering Mask
        mask = np.ones(n_jobs, dtype=bool)
        
        if industry_filter and industry_filter.lower() != "all":
            mask &= (self.metadata_df['industry_lower'] == industry_filter.lower()).to_numpy()
            
        if preferred_work_type and preferred_work_type.lower() != "all":
            mask &= (self.metadata_df['work_type_lower'] == preferred_work_type.lower()).to_numpy()
            
        if location_filter and location_filter.strip():
            loc_lower = location_filter.strip().lower()
            mask &= self.metadata_df['location_lower'].str.contains(loc_lower, regex=False).to_numpy()
            
        valid_indices = np.where(mask)[0]
        if len(valid_indices) == 0:
            valid_indices = np.arange(n_jobs)
            
        # 5. Two-Stage Candidate Pruning:
        # Select top candidates based on TF-IDF similarity to perform fine-grained scoring in <15ms
        pool_k = min(candidate_pool_size, len(valid_indices))
        if len(valid_indices) > pool_k:
            valid_tfidf = tfidf_scores[valid_indices]
            top_pool_local = np.argpartition(valid_tfidf, -pool_k)[-pool_k:]
            candidate_indices = valid_indices[top_pool_local]
        else:
            candidate_indices = valid_indices
            
        # 6. Fine-grained scoring for candidate pool
        cand_metadata = self.metadata_df.iloc[candidate_indices]
        
        skill_scores = np.zeros(len(candidate_indices))
        title_scores = np.zeros(len(candidate_indices))
        pref_scores = np.zeros(len(candidate_indices))
        
        user_exp_lower = user_experience.lower()
        target_role_lower = target_role.lower().strip()
        
        cand_skills_list = cand_metadata['skills_list'].tolist()
        cand_titles = cand_metadata['title_lower'].tolist()
        cand_exps = cand_metadata['exp_level_lower'].tolist()
        cand_work_types = cand_metadata['work_type_lower'].tolist()
        cand_tfidf = tfidf_scores[candidate_indices]
        
        for i in range(len(candidate_indices)):
            job_skills = cand_skills_list[i]
            # Skill overlap
            if job_skills:
                job_skills_lower = [s.lower() for s in job_skills]
                matched_cnt = sum(1 for s in job_skills_lower if s in user_skills_lower)
                skill_scores[i] = matched_cnt / max(1, len(job_skills_lower))
            else:
                skill_scores[i] = 0.3 * cand_tfidf[i]
                
            # Title similarity
            if target_role_lower:
                j_title = cand_titles[i]
                if target_role_lower == j_title:
                    title_scores[i] = 1.0
                elif target_role_lower in j_title:
                    title_scores[i] = 0.85
                else:
                    # Token overlap for title
                    role_tokens = set(target_role_lower.split())
                    title_tokens = set(j_title.split())
                    common = role_tokens & title_tokens
                    if common:
                        title_scores[i] = len(common) / max(len(role_tokens), 1)
                    else:
                        title_scores[i] = 0.2
            else:
                title_scores[i] = 0.5
                
            # Preference & Experience match
            exp_match = 1.0 if cand_exps[i] == user_exp_lower else 0.5
            work_match = 1.0 if (not preferred_work_type or cand_work_types[i] == preferred_work_type.lower()) else 0.5
            pref_scores[i] = 0.6 * exp_match + 0.4 * work_match
            
        # 7. Total Hybrid Score Computation
        hybrid_scores = (
            w['tfidf'] * cand_tfidf +
            w['skill'] * skill_scores +
            w['title'] * title_scores +
            w['preference'] * pref_scores
        )
        
        # 8. Select Top N Recommendations
        top_k = min(top_n, len(candidate_indices))
        top_local_idx = np.argsort(hybrid_scores)[::-1][:top_k]
        top_global_idx = candidate_indices[top_local_idx]
        
        # 9. Build detailed recommendation items and aggregate skill gaps
        recommendations = []
        all_missing_skills_count: Dict[str, int] = {}
        
        for rank, (l_idx, g_idx) in enumerate(zip(top_local_idx, top_global_idx), 1):
            row = self.metadata_df.iloc[g_idx]
            job_skills = row['skills_list']
            
            # Exact matched and missing canonical skills
            matched_skills = [s for s in job_skills if s.lower() in user_skills_lower]
            missing_skills = [s for s in job_skills if s.lower() not in user_skills_lower]
            
            for ms in missing_skills:
                all_missing_skills_count[ms] = all_missing_skills_count.get(ms, 0) + 1
                
            match_pct = round(float(hybrid_scores[l_idx]) * 100, 1)
            skill_pct = round((len(matched_skills) / max(1, len(job_skills))) * 100, 1) if job_skills else round(float(cand_tfidf[l_idx]) * 100, 1)
            
            recommendations.append({
                'rank': rank,
                'job_id': str(row['id']),
                'title': str(row['title']),
                'company': str(row['company']),
                'location': str(row['location']),
                'work_type': str(row['work_type']),
                'employment_type': str(row['employment_type']),
                'experience_level': str(row['experience_level']),
                'industry': str(row['industry']),
                'match_score': match_pct,
                'score_breakdown': {
                    'tfidf_score': round(float(cand_tfidf[l_idx]) * 100, 1),
                    'skill_score': round(float(skill_scores[l_idx]) * 100, 1),
                    'title_score': round(float(title_scores[l_idx]) * 100, 1),
                    'preference_score': round(float(pref_scores[l_idx]) * 100, 1)
                },
                'matched_skills': matched_skills,
                'missing_skills': missing_skills,
                'skill_match_percentage': skill_pct,
                'url': str(row['url'])
            })
            
        # 10. Comprehensive Skill Gap & Roadmap Generation
        top_missing_skills = sorted(all_missing_skills_count.items(), key=lambda x: x[1], reverse=True)[:10]
        
        # If top jobs had few missing skills, also sample prevalent high-demand skills in the target industry
        if len(top_missing_skills) < 3:
            industry = recommendations[0]['industry'] if recommendations else "Software Engineering"
            industry_jobs = self.metadata_df[self.metadata_df['industry'] == industry]
            ind_missing_count: Dict[str, int] = {}
            for s_list in industry_jobs['skills_list'].iloc[:500]:
                for s in s_list:
                    if s.lower() not in user_skills_lower:
                        ind_missing_count[s] = ind_missing_count.get(s, 0) + 1
            extra_missing = sorted(ind_missing_count.items(), key=lambda x: x[1], reverse=True)[:6]
            for s, cnt in extra_missing:
                if s not in dict(top_missing_skills):
                    top_missing_skills.append((s, cnt))
                    
        missing_skills_summary = [
            {
                'skill': skill,
                'frequency_in_top_jobs': count,
                'importance': 'Must Have' if count >= max(2, int(top_k * 0.3)) else 'Good to Have'
            }
            for skill, count in top_missing_skills[:10]
        ]
        
        # Dynamic career learning roadmap
        roadmap = []
        if top_missing_skills:
            p1_skills = [s[0] for s in top_missing_skills[:3]]
            roadmap.append({
                'phase': 'Phase 1: High-Priority Core Competencies (Weeks 1-4)',
                'skills': p1_skills,
                'description': f"Master {', '.join(p1_skills)} to directly bridge top gaps for {target_role or 'target tech'} roles and boost match rate."
            })
        if len(top_missing_skills) > 3:
            p2_skills = [s[0] for s in top_missing_skills[3:6]]
            roadmap.append({
                'phase': 'Phase 2: Architecture & Scalability Tools (Weeks 5-8)',
                'skills': p2_skills,
                'description': f"Adopt {', '.join(p2_skills)} for distributed systems, automation, and enterprise readiness."
            })
        if len(top_missing_skills) > 6:
            p3_skills = [s[0] for s in top_missing_skills[6:9]]
            roadmap.append({
                'phase': 'Phase 3: Advanced Specialization & Leadership (Weeks 9-12)',
                'skills': p3_skills,
                'description': f"Gain expertise in {', '.join(p3_skills)} to qualify for Senior and Lead engineering positions."
            })
            
        inference_time_ms = round((time.time() - t_start) * 1000, 2)
        
        return {
            'user_profile': {
                'skills': canonical_user_skills,
                'experience_level': user_experience,
                'target_role': target_role,
                'preferred_work_type': preferred_work_type or 'Any'
            },
            'summary': {
                'total_jobs_evaluated': n_jobs,
                'candidate_pool_size': len(candidate_indices),
                'top_recommendations_count': len(recommendations),
                'inference_time_ms': inference_time_ms
            },
            'recommendations': recommendations,
            'skill_gap_analysis': {
                'user_skills_count': len(canonical_user_skills),
                'top_missing_skills': missing_skills_summary,
                'learning_roadmap': roadmap
            }
        }

    def score_jobs_for_candidate(
        self,
        job_indices: List[int],
        user_skills: List[str],
        user_experience: str = "Mid",
        target_role: str = ""
    ) -> List[Dict[str, Any]]:
        """
        Computes fast hybrid match scores (0-100), score breakdown, matched skills,
        and missing skills for a specific list of job row indices in metadata_df.
        """
        if not self.is_loaded:
            self.load()

        if not job_indices:
            return []

        # 1. Normalize user skills
        user_skill_set: Set[str] = {s.strip() for s in user_skills if s and s.strip()}
        user_skills_lower = {s.lower() for s in user_skill_set}

        # 2. Build user query representation
        query_parts = []
        if target_role:
            query_parts.extend([target_role, target_role])
        if user_skill_set:
            query_parts.append(" ".join(sorted(list(user_skill_set))))
        user_query_text = " ".join(query_parts).strip()
        if not user_query_text:
            user_query_text = "software engineer developer"

        # 3. Vector dot-product for the requested slice
        user_vector = self.vectorizer.transform([user_query_text])
        sub_matrix = self.tfidf_matrix[job_indices]
        raw_tfidf = sub_matrix.dot(user_vector.T).toarray().ravel()
        # Calibrate relative to typical top corpus cosine similarity (~0.40)
        cand_tfidf = np.clip(raw_tfidf / 0.40, 0.0, 1.0)

        # 4. Hybrid weights
        w = {'tfidf': 0.40, 'skill': 0.35, 'title': 0.15, 'preference': 0.10}

        target_role_lower = target_role.lower().strip()
        role_tokens = set(target_role_lower.split()) if target_role_lower else set()
        user_exp_lower = user_experience.lower().split()[0] if user_experience else "mid"

        results = []
        for i, g_idx in enumerate(job_indices):
            row = self.metadata_df.iloc[g_idx]
            job_skills = row['skills_list'] if isinstance(row['skills_list'], list) else []

            # Skill overlap
            if job_skills:
                job_skills_lower = [s.lower() for s in job_skills]
                matched_skills = [s for s in job_skills if s.lower() in user_skills_lower]
                missing_skills = [s for s in job_skills if s.lower() not in user_skills_lower]
                user_ratio = len(matched_skills) / max(1, len(user_skills_lower))
                job_ratio = len(matched_skills) / max(1, len(job_skills_lower))
                skill_score = max(job_ratio, (user_ratio * 0.7 + job_ratio * 0.3))
            else:
                matched_skills = []
                missing_skills = []
                skill_score = 0.3 * float(cand_tfidf[i])

            # Title similarity
            cand_title = str(row.get('title_lower', ''))
            if target_role_lower:
                if target_role_lower == cand_title:
                    title_score = 1.0
                elif target_role_lower in cand_title:
                    title_score = 0.85
                else:
                    title_tokens = set(cand_title.split())
                    common = role_tokens & title_tokens
                    title_score = (len(common) / max(len(role_tokens), 1)) if common else 0.2
            else:
                title_score = 0.5

            # Experience match
            cand_exp = str(row.get('exp_level_lower', ''))
            exp_match = 1.0 if (cand_exp and user_exp_lower in cand_exp) else 0.5
            pref_score = exp_match

            # Hybrid score
            raw_hybrid = (
                w['tfidf'] * float(cand_tfidf[i]) +
                w['skill'] * skill_score +
                w['title'] * title_score +
                w['preference'] * pref_score
            )
            match_pct = round(min(100.0, max(0.0, float(raw_hybrid) * 100.0)), 1)

            results.append({
                'match_score': match_pct,
                'score_breakdown': {
                    'tfidf_score': round(float(cand_tfidf[i]) * 100.0, 1),
                    'skill_score': round(float(skill_score) * 100.0, 1),
                    'title_score': round(float(title_score) * 100.0, 1),
                    'preference_score': round(float(pref_score) * 100.0, 1),
                },
                'matched_skills': matched_skills,
                'missing_skills': missing_skills,
            })

        return results

_global_recommender: Optional[RecommendationEngine] = None

def get_recommender() -> RecommendationEngine:
    """Singleton getter for the recommendation engine in FastAPI."""
    global _global_recommender
    if _global_recommender is None:
        _global_recommender = RecommendationEngine()
        _global_recommender.load()
    return _global_recommender
