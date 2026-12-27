import os
import json
import sqlite3
import pandas as pd
from typing import Optional, List, Dict
from fastapi import APIRouter, HTTPException, Query, Depends
from app.schemas.job import JobsListResponse, JobDetailResponse, JobListItem
from app.core.recommender import get_recommender, RecommendationEngine
from app.core.skill_extractor import extract_skills

router = APIRouter(prefix="/jobs", tags=["Jobs"])

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "data", "careermatch.db")

FALLBACK_INDUSTRY_SKILLS: Dict[str, List[str]] = {
    "software engineering": ["Python", "Git", "REST API", "System Design", "Docker", "CI/CD"],
    "backend development": ["Python", "Node.js", "SQL", "REST API", "PostgreSQL", "Docker"],
    "frontend development": ["React", "JavaScript", "TypeScript", "HTML", "CSS", "Tailwind CSS"],
    "data science": ["Python", "SQL", "Pandas", "Scikit-learn", "Machine Learning", "Data Modeling"],
    "machine learning": ["Python", "PyTorch", "TensorFlow", "Scikit-learn", "Deep Learning", "MLOps"],
    "cloud / devops": ["Docker", "Kubernetes", "AWS", "CI/CD", "Linux", "Terraform"],
    "cybersecurity": ["Network Security", "Security", "IAM", "Firewall", "Penetration Testing"],
    "mobile development": ["Swift", "Kotlin", "React Native", "Flutter", "iOS", "Android"],
    "qa & testing": ["Selenium", "PyTest", "Jest", "CI/CD", "Unit Testing", "Automation"],
}

def get_job_record_from_db(job_id: str) -> Optional[dict]:
    """Retrieve full job row from SQLite database if available."""
    if not os.path.exists(DB_PATH):
        return None
    try:
        with sqlite3.connect(DB_PATH) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM jobs WHERE id = ?", (str(job_id),))
            row = cursor.fetchone()
            if row:
                return dict(row)
    except Exception:
        pass
    return None

@router.get("", response_model=JobsListResponse)
async def list_jobs(
    q: Optional[str] = Query(None, description="Search keyword across title and company"),
    industry: Optional[str] = Query(None, description="Industry filter"),
    experience_level: Optional[str] = Query(None, description="Experience level filter"),
    work_type: Optional[str] = Query(None, description="Work type filter"),
    location: Optional[str] = Query(None, description="Location search"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    candidate_skills: Optional[str] = Query(None, description="Comma-separated candidate skills for match score computation"),
    candidate_role: Optional[str] = Query(None, description="Candidate target role"),
    candidate_experience: Optional[str] = Query(None, description="Candidate experience level"),
    engine: RecommendationEngine = Depends(get_recommender)
):
    """
    Paginated search and filter across 134,000+ cleaned tech job postings.
    """
    try:
        df = engine.metadata_df
        if df is None or len(df) == 0:
            raise HTTPException(status_code=503, detail="Job index is not ready.")
            
        # Clean parameter values safely
        q_str = q.strip() if isinstance(q, str) and q.strip() else None
        ind_str = industry.strip() if isinstance(industry, str) and industry.strip() else None
        exp_str = experience_level.strip() if isinstance(experience_level, str) and experience_level.strip() else None
        wt_str = work_type.strip() if isinstance(work_type, str) and work_type.strip() else None
        loc_str = location.strip() if isinstance(location, str) and location.strip() else None
        cand_skills_str = candidate_skills.strip() if isinstance(candidate_skills, str) and candidate_skills.strip() else None
        cand_role_str = candidate_role.strip() if isinstance(candidate_role, str) and candidate_role.strip() else None
        cand_exp_str = candidate_experience.strip() if isinstance(candidate_experience, str) and candidate_experience.strip() else None

        mask = pd.Series(True, index=df.index)
        
        if q_str:
            q_lower = q_str.lower()
            mask &= (
                df['title_lower'].str.contains(q_lower, regex=False, na=False) |
                df['company'].fillna('').str.lower().str.contains(q_lower, regex=False)
            )
            
        if ind_str and ind_str.lower() != "all":
            mask &= (df['industry_lower'] == ind_str.lower())
            
        if exp_str and exp_str.lower() != "all":
            mask &= (df['exp_level_lower'] == exp_str.lower())
            
        if wt_str and wt_str.lower() != "all":
            mask &= (df['work_type_lower'] == wt_str.lower())
            
        if loc_str:
            loc_lower = loc_str.lower()
            mask &= df['location_lower'].str.contains(loc_lower, regex=False, na=False)
            
        filtered_df = df[mask]
        total = len(filtered_df)
        total_pages = max(1, (total + page_size - 1) // page_size)
        
        start_idx = (page - 1) * page_size
        end_idx = start_idx + page_size
        page_items_df = filtered_df.iloc[start_idx:end_idx]
        
        # Check if logged-in candidate profile was provided
        candidate_scores = None
        has_candidate = bool(cand_skills_str or cand_role_str)
        if has_candidate and len(page_items_df) > 0:
            user_skills = [s.strip() for s in cand_skills_str.split(",")] if cand_skills_str else []
            row_indices = [engine.metadata_df.index.get_loc(idx) for idx in page_items_df.index]
            candidate_scores = engine.score_jobs_for_candidate(
                job_indices=row_indices,
                user_skills=user_skills,
                user_experience=cand_exp_str or "Mid",
                target_role=cand_role_str or ""
            )

        items = []
        for i, (_, row) in enumerate(page_items_df.iterrows()):
            skills = row['skills_list'] if isinstance(row['skills_list'], list) else []
            score_info = candidate_scores[i] if candidate_scores and i < len(candidate_scores) else {}

            items.append(JobListItem(
                id=str(row['id']),
                title=str(row['title']),
                company=str(row['company']),
                location=str(row['location']),
                work_type=str(row['work_type']),
                employment_type=str(row['employment_type']),
                experience_level=str(row['experience_level']),
                industry=str(row['industry']),
                skills_extracted=skills,
                url=str(row['url']),
                salary_min=float(row['salary_min']) if pd.notna(row.get('salary_min')) else None,
                salary_max=float(row['salary_max']) if pd.notna(row.get('salary_max')) else None,
                salary_currency=str(row.get('salary_currency', 'USD')) if pd.notna(row.get('salary_currency')) else 'USD',
                education=str(row.get('education', '')) if pd.notna(row.get('education')) else None,
                posted_date=str(row.get('posted_date', '')) if pd.notna(row.get('posted_date')) else None,
                match_score=score_info.get('match_score'),
                score_breakdown=score_info.get('score_breakdown'),
                matched_skills=score_info.get('matched_skills'),
                missing_skills=score_info.get('missing_skills'),
            ))
            
        return JobsListResponse(
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
            items=items
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error listing jobs: {str(e)}")

@router.get("/{job_id}", response_model=JobDetailResponse)
async def get_job_detail(
    job_id: str,
    engine: RecommendationEngine = Depends(get_recommender)
):
    """
    Fetch full job posting details by job ID with rich descriptions, requirements, and skills.
    """
    try:
        # Check SQLite DB first for rich descriptions and requirements
        db_job = get_job_record_from_db(job_id)
        
        # Also check engine dataframe
        df = engine.metadata_df
        match = df[df['id'].astype(str) == str(job_id)] if df is not None else []
        row = match.iloc[0] if len(match) > 0 else None
        
        if not db_job and row is None:
            raise HTTPException(status_code=404, detail=f"Job with ID {job_id} not found.")

        # Extract values with precedence
        title = str(db_job.get('title') if db_job else row['title'])
        company = str(db_job.get('company') if db_job else row['company'])
        location = str(db_job.get('location') if db_job else row['location'])
        work_type = str(db_job.get('work_type') if db_job else row['work_type'])
        employment_type = str(db_job.get('employment_type') if db_job else row['employment_type'])
        experience_level = str(db_job.get('experience_level') if db_job else row['experience_level'])
        industry = str(db_job.get('industry') if db_job else row['industry'])
        url = str(db_job.get('url') if db_job else row['url'])
        
        education = None
        if db_job and db_job.get('education') and str(db_job['education']).lower() not in ['nan', 'none', '']:
            education = str(db_job['education'])
        elif row is not None and pd.notna(row.get('education')) and str(row.get('education')).lower() not in ['nan', 'none', '']:
            education = str(row['education'])
            
        salary_min = None
        if db_job and db_job.get('salary_min') is not None:
            try: salary_min = float(db_job['salary_min'])
            except (ValueError, TypeError): pass
        if salary_min is None and row is not None and pd.notna(row.get('salary_min')):
            try: salary_min = float(row['salary_min'])
            except (ValueError, TypeError): pass

        salary_max = None
        if db_job and db_job.get('salary_max') is not None:
            try: salary_max = float(db_job['salary_max'])
            except (ValueError, TypeError): pass
        if salary_max is None and row is not None and pd.notna(row.get('salary_max')):
            try: salary_max = float(row['salary_max'])
            except (ValueError, TypeError): pass

        salary_currency = "USD"
        if db_job and db_job.get('salary_currency') and str(db_job['salary_currency']).lower() != 'nan':
            salary_currency = str(db_job['salary_currency'])
        elif row is not None and pd.notna(row.get('salary_currency')):
            salary_currency = str(row['salary_currency'])

        posted_date = None
        if db_job and db_job.get('posted_date') and str(db_job['posted_date']).lower() != 'nan':
            posted_date = str(db_job['posted_date'])
        elif row is not None and pd.notna(row.get('posted_date')):
            posted_date = str(row['posted_date'])

        # Skills extraction and deduplication
        skills: List[str] = []
        if db_job and db_job.get('skills_extracted'):
            raw_sk = db_job['skills_extracted']
            if isinstance(raw_sk, str):
                try:
                    parsed = json.loads(raw_sk)
                    if isinstance(parsed, list):
                        skills.extend(parsed)
                except Exception:
                    pass
            elif isinstance(raw_sk, list):
                skills.extend(raw_sk)
                
        if not skills and row is not None:
            sk_list = row.get('skills_list')
            if isinstance(sk_list, list):
                skills.extend(sk_list)

        # Description
        raw_desc = ""
        if db_job and db_job.get('description'):
            raw_desc = str(db_job['description']).strip()
        elif row is not None and pd.notna(row.get('description')):
            raw_desc = str(row['description']).strip()
            
        if not raw_desc or raw_desc.lower() in ['nan', 'none', '']:
            raw_desc = (
                f"About the Role:\n"
                f"{company} is seeking an experienced and dedicated {title} to join their team in {location} ({work_type}). "
                f"In this position, you will collaborate with cross-functional technical teams, solve complex engineering challenges, "
                f"and design scalable solutions aligned with industry best practices.\n\n"
                f"Core Responsibilities:\n"
                f"• Lead technical planning, architectural design, and end-to-end execution of projects.\n"
                f"• Collaborate with engineering teams, project managers, and product partners to deliver high-quality outcomes.\n"
                f"• Implement modern development methodologies, optimize system performance, and maintain rigorous code quality.\n"
                f"• Conduct code and design reviews, participate in CI/CD pipeline deployments, and mentor fellow team members."
            )

        # Requirements
        raw_req = ""
        if db_job and db_job.get('requirements'):
            raw_req = str(db_job['requirements']).strip()
        elif row is not None and pd.notna(row.get('requirements')):
            raw_req = str(row['requirements']).strip()

        if not raw_req or raw_req.lower() in ['nan', 'none', '']:
            edu_text = education if education else "Bachelor's degree in Computer Science, Engineering, or equivalent practical experience"
            raw_req = (
                f"Key Qualifications & Requirements:\n"
                f"• {experience_level} level professional experience in {industry} or related domain.\n"
                f"• Education: {edu_text}.\n"
                f"• Proficiency in modern development methodologies, debugging, and continuous delivery.\n"
                f"• Strong problem-solving aptitude, communication skills, and collaborative team mindset."
            )

        # If skills still empty, run extractor on description + requirements + title
        if not skills:
            extracted = extract_skills(f"{raw_desc} {raw_req} {title}")
            if extracted:
                skills.extend(extracted)

        # If still empty, supply relevant canonical domain skills
        if not skills:
            ind_lower = industry.lower()
            for k, fallback_sk in FALLBACK_INDUSTRY_SKILLS.items():
                if k in ind_lower or ind_lower in k:
                    skills.extend(fallback_sk[:5])
                    break
            if not skills:
                skills = ["Git", "Agile", "System Design", "Problem Solving"]

        # Ensure uniqueness while preserving order
        unique_skills = []
        seen = set()
        for s in skills:
            if s and s not in seen:
                seen.add(s)
                unique_skills.append(s)

        return JobDetailResponse(
            id=str(job_id),
            title=title,
            company=company,
            location=location,
            work_type=work_type,
            employment_type=employment_type,
            experience_level=experience_level,
            education=education,
            salary_min=salary_min,
            salary_max=salary_max,
            salary_currency=salary_currency,
            description=raw_desc,
            requirements=raw_req,
            skills_extracted=unique_skills,
            industry=industry,
            posted_date=posted_date,
            url=url
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching job details: {str(e)}")
