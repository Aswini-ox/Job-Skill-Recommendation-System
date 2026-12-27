from typing import List, Optional, Any
from pydantic import BaseModel, Field

class JobDetailResponse(BaseModel):
    id: str
    title: str
    company: str
    location: str
    work_type: str
    employment_type: str
    experience_level: str
    education: Optional[str] = None
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    salary_currency: Optional[str] = "USD"
    description: Optional[str] = ""
    requirements: Optional[str] = ""
    skills_extracted: List[str] = Field(default_factory=list)
    industry: str
    posted_date: Optional[str] = None
    url: str

class JobListItem(BaseModel):
    id: str
    title: str
    company: str
    location: str
    work_type: str
    employment_type: str
    experience_level: str
    industry: str
    skills_extracted: List[str]
    url: str
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    salary_currency: Optional[str] = "USD"
    education: Optional[str] = None
    posted_date: Optional[str] = None
    match_score: Optional[float] = None
    score_breakdown: Optional[dict] = None
    matched_skills: Optional[List[str]] = None
    missing_skills: Optional[List[str]] = None

class JobsListResponse(BaseModel):
    total: int
    page: int
    page_size: int
    total_pages: int
    items: List[JobListItem]
