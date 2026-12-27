from typing import List, Dict, Any
from pydantic import BaseModel

class SkillFrequency(BaseModel):
    skill: str
    count: int
    category: str
    percentage: float

class IndustryStat(BaseModel):
    industry: str
    job_count: int
    percentage: float

class ExperienceStat(BaseModel):
    experience_level: str
    count: int
    percentage: float

class WorkTypeStat(BaseModel):
    work_type: str
    count: int
    percentage: float

class AnalyticsOverviewResponse(BaseModel):
    total_jobs: int
    top_skills: List[SkillFrequency]
    industry_distribution: List[IndustryStat]
    experience_distribution: List[ExperienceStat]
    work_type_distribution: List[WorkTypeStat]
    top_companies: List[Dict[str, Any]]
    total_unique_skills: int
