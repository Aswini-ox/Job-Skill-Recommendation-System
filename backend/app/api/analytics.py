import os
import json
from collections import Counter
from fastapi import APIRouter, HTTPException, Depends
from app.schemas.analytics import (
    AnalyticsOverviewResponse, SkillFrequency, IndustryStat, ExperienceStat, WorkTypeStat
)
from app.core.recommender import get_recommender, RecommendationEngine
from app.core.skill_extractor import get_skill_category

router = APIRouter(prefix="/analytics", tags=["Market Analytics"])

_cached_overview = None

@router.get("/overview", response_model=AnalyticsOverviewResponse)
async def get_analytics_overview(
    engine: RecommendationEngine = Depends(get_recommender)
):
    """
    Get aggregated market intelligence, top in-demand skills, industry breakdown,
    and employment trends computed over 134,854 tech jobs.
    """
    global _cached_overview
    if _cached_overview is not None:
        return _cached_overview
        
    try:
        df = engine.metadata_df
        total_jobs = len(df)
        
        # 1. Skill Frequency Calculation
        skill_counter = Counter()
        for s_list in df['skills_list']:
            if isinstance(s_list, list):
                skill_counter.update(s_list)
                
        top_skills_list = []
        for skill, count in skill_counter.most_common(25):
            top_skills_list.append(SkillFrequency(
                skill=skill,
                count=count,
                category=get_skill_category(skill),
                percentage=round((count / total_jobs) * 100, 2)
            ))
            
        # 2. Industry Distribution
        ind_counts = df['industry'].value_counts()
        ind_dist = [
            IndustryStat(
                industry=str(ind),
                job_count=int(cnt),
                percentage=round((cnt / total_jobs) * 100, 2)
            )
            for ind, cnt in ind_counts.items()
        ]
        
        # 3. Experience Level Distribution
        exp_counts = df['experience_level'].value_counts()
        exp_dist = [
            ExperienceStat(
                experience_level=str(exp),
                count=int(cnt),
                percentage=round((cnt / total_jobs) * 100, 2)
            )
            for exp, cnt in exp_counts.items()
        ]
        
        # 4. Work Type Distribution
        wt_counts = df['work_type'].value_counts()
        wt_dist = [
            WorkTypeStat(
                work_type=str(wt),
                count=int(cnt),
                percentage=round((cnt / total_jobs) * 100, 2)
            )
            for wt, cnt in wt_counts.items()
        ]
        
        # 5. Top Hiring Companies
        top_companies = [
            {"company": str(comp), "postings": int(cnt)}
            for comp, cnt in df['company'].value_counts().head(10).items()
            if comp and str(comp).strip()
        ]
        
        _cached_overview = AnalyticsOverviewResponse(
            total_jobs=total_jobs,
            top_skills=top_skills_list,
            industry_distribution=ind_dist,
            experience_distribution=exp_dist,
            work_type_distribution=wt_dist,
            top_companies=top_companies,
            total_unique_skills=len(skill_counter)
        )
        return _cached_overview
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error calculating market analytics: {str(e)}")
