from typing import List, Dict
from pydantic import BaseModel, Field

class SkillTaxonomyResponse(BaseModel):
    categories: Dict[str, List[str]]
    all_skills: List[str]
    total_skills: int

class SkillExtractRequest(BaseModel):
    text: str = Field(..., description="Text or resume to extract skills from")

class SkillExtractResponse(BaseModel):
    skills_extracted: List[str]
    total_found: int
