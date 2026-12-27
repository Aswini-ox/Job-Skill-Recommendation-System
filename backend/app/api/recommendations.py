import os
import json
from typing import Optional, List
from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Depends
from app.schemas.recommendation import (
    RecommendRequest, RecommendResponse, SkillGapRequest, SkillGapResponse
)
from app.core.recommender import get_recommender, RecommendationEngine
from app.core.skill_extractor import extract_skills
from app.core.resume_parser import extract_text_from_file

router = APIRouter(prefix="/recommend", tags=["Recommendations"])

@router.post("", response_model=RecommendResponse)
async def get_recommendations(
    request: RecommendRequest,
    engine: RecommendationEngine = Depends(get_recommender)
):
    """
    Generate personalized job recommendations with match breakdowns,
    skill gap analysis, and tailored learning roadmaps.
    """
    try:
        results = engine.recommend(
            user_skills=request.skills,
            user_experience=request.experience_level,
            target_role=request.target_role or "",
            resume_text=request.resume_text or "",
            preferred_work_type=request.preferred_work_type,
            industry_filter=request.industry_filter,
            location_filter=request.location_filter,
            top_n=request.top_n,
            weights=request.weights
        )
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating recommendations: {str(e)}")

@router.post("/resume", response_model=RecommendResponse)
async def recommend_from_resume_upload(
    file: UploadFile = File(...),
    target_role: Optional[str] = Form(""),
    experience_level: Optional[str] = Form("Mid"),
    preferred_work_type: Optional[str] = Form(None),
    industry_filter: Optional[str] = Form(None),
    top_n: int = Form(20),
    engine: RecommendationEngine = Depends(get_recommender)
):
    """
    Upload a resume file (PDF, DOCX, TXT), automatically extract skills,
    and generate personalized job recommendations and skill gap roadmap.
    """
    try:
        content = await file.read()
        resume_text = extract_text_from_file(content, file.filename)
        if not resume_text:
            raise HTTPException(status_code=400, detail="Could not extract readable text from uploaded file.")
            
        extracted_skills = extract_skills(resume_text)
        
        results = engine.recommend(
            user_skills=extracted_skills,
            user_experience=experience_level or "Mid",
            target_role=target_role or "",
            resume_text=resume_text,
            preferred_work_type=preferred_work_type,
            industry_filter=industry_filter,
            top_n=top_n
        )
        return results
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing resume upload: {str(e)}")

@router.post("/skill-gap", response_model=SkillGapResponse)
async def get_skill_gap_analysis(
    request: SkillGapRequest,
    engine: RecommendationEngine = Depends(get_recommender)
):
    """
    Dedicated skill gap analysis endpoint comparing user skills against
    market demand for a target role and industry.
    """
    try:
        results = engine.recommend(
            user_skills=request.user_skills,
            target_role=request.target_role,
            industry_filter=request.industry,
            top_n=20
        )
        gap = results["skill_gap_analysis"]
        return {
            "user_skills": request.user_skills,
            "target_role": request.target_role,
            "top_missing_skills": gap["top_missing_skills"],
            "learning_roadmap": gap["learning_roadmap"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error computing skill gap: {str(e)}")
