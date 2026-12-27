from typing import List, Dict, Optional, Any
from pydantic import BaseModel, Field

class RecommendRequest(BaseModel):
    skills: List[str] = Field(default_factory=list, description="List of user's skills")
    experience_level: str = Field(default="Mid", description="Entry, Mid, Senior, or Executive")
    target_role: Optional[str] = Field(default="", description="Desired target job title")
    resume_text: Optional[str] = Field(default="", description="Optional raw text from resume")
    preferred_work_type: Optional[str] = Field(default=None, description="Remote, Hybrid, On-site, or Any")
    industry_filter: Optional[str] = Field(default=None, description="Specific tech industry domain")
    location_filter: Optional[str] = Field(default=None, description="Location search query")
    top_n: int = Field(default=20, ge=1, le=100, description="Number of recommendations")
    weights: Optional[Dict[str, float]] = Field(
        default=None,
        description="Custom scoring weights for tfidf, skill, title, preference"
    )

class ScoreBreakdown(BaseModel):
    tfidf_score: float
    skill_score: float
    title_score: float
    preference_score: float

class JobRecommendation(BaseModel):
    rank: int
    job_id: str
    title: str
    company: str
    location: str
    work_type: str
    employment_type: str
    experience_level: str
    industry: str
    match_score: float
    score_breakdown: ScoreBreakdown
    matched_skills: List[str]
    missing_skills: List[str]
    skill_match_percentage: float
    url: str

class SkillGapItem(BaseModel):
    skill: str
    frequency_in_top_jobs: int
    importance: str

class RoadmapPhase(BaseModel):
    phase: str
    skills: List[str]
    description: str

class SkillGapAnalysis(BaseModel):
    user_skills_count: int
    top_missing_skills: List[SkillGapItem]
    learning_roadmap: List[RoadmapPhase]

class UserProfile(BaseModel):
    skills: List[str]
    experience_level: str
    target_role: str
    preferred_work_type: str

class RecommendSummary(BaseModel):
    total_jobs_evaluated: int
    candidate_pool_size: int
    top_recommendations_count: int
    inference_time_ms: float

class RecommendResponse(BaseModel):
    user_profile: UserProfile
    summary: RecommendSummary
    recommendations: List[JobRecommendation]
    skill_gap_analysis: SkillGapAnalysis

class SkillGapRequest(BaseModel):
    user_skills: List[str] = Field(default_factory=list)
    target_role: str = Field(default="Software Engineer")
    industry: Optional[str] = Field(default=None)

class SkillGapResponse(BaseModel):
    user_skills: List[str]
    target_role: str
    top_missing_skills: List[SkillGapItem]
    learning_roadmap: List[RoadmapPhase]
