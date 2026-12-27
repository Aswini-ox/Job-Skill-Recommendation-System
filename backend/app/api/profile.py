from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional, Dict, Any, Union

router = APIRouter(prefix="/profile", tags=["Profile"])

class ProfileSchema(BaseModel):
    name: Optional[str] = "Alex Chen"
    email: Optional[str] = "alex.chen@careermatch.ai"
    phone: Optional[str] = None
    location: Optional[str] = None
    role: Optional[str] = "Python Backend Engineer"
    headline: Optional[str] = None
    bio: Optional[str] = None
    years_experience: Optional[Union[str, int]] = "6"
    preferred_location: Optional[str] = "Remote Only"
    skills: List[str] = []
    education: List[Dict[str, Any]] = []
    experience: List[Dict[str, Any]] = []
    desired_role: Optional[str] = None
    job_type: Optional[str] = None
    remote_preference: Optional[str] = None
    salary_expectation: Optional[str] = None

_stored_profile: Dict[str, Any] = {
    "name": "Alex Chen",
    "email": "alex.chen@careermatch.ai",
    "phone": "+1 (555) 382-9104",
    "location": "San Francisco, CA (Remote)",
    "role": "Python Backend Engineer",
    "headline": "Senior Full Stack & Python Engineer",
    "bio": "Dedicated backend systems engineer with 6+ years building scalable Python microservices, distributed cloud architecture, and high-performance ML vector indexes.",
    "years_experience": "6",
    "preferred_location": "Remote Only",
    "skills": ["Python", "SQL", "Docker", "AWS", "FastAPI", "PostgreSQL", "Git", "Redis"],
    "education": [
        {"id": "edu-1", "degree": "B.S. in Computer Science", "school": "University of California, Berkeley", "year": "2019"}
    ],
    "experience": [
        {"id": "exp-1", "role": "Senior Backend Engineer", "company": "Auspify Technologies", "duration": "2022 — Present", "description": "Architected distributed FastAPI services and vector search pipeline indexing 134k tech jobs."},
        {"id": "exp-2", "role": "Software Engineer", "company": "CloudScale Systems", "duration": "2019 — 2022", "description": "Engineered Python microservices, optimized SQL queries, and maintained CI/CD automated test pipelines."}
    ],
    "desired_role": "Senior Backend Architect",
    "job_type": "Full-time",
    "remote_preference": "Remote Only",
    "salary_expectation": "$150,000 — $190,000 / year"
}

@router.get("")
async def get_profile():
    return _stored_profile

@router.post("")
@router.put("")
async def update_profile(data: ProfileSchema):
    global _stored_profile
    _stored_profile.update(data.dict())
    return {
        "status": "success",
        "message": "Candidate profile updated successfully",
        "profile": _stored_profile
    }
