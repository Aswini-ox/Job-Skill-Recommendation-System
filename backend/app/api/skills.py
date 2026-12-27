from typing import List, Optional
from fastapi import APIRouter, Query
from app.schemas.skill import SkillTaxonomyResponse, SkillExtractRequest, SkillExtractResponse
from app.core.skill_extractor import SKILLS_VOCABULARY, get_all_canonical_skills, extract_skills

router = APIRouter(prefix="/skills", tags=["Skills Taxonomy"])

@router.get("/taxonomy", response_model=SkillTaxonomyResponse)
async def get_skills_taxonomy():
    """
    Get the complete curated taxonomy of canonical skills categorized by domain.
    """
    all_skills = get_all_canonical_skills()
    return SkillTaxonomyResponse(
        categories=SKILLS_VOCABULARY,
        all_skills=all_skills,
        total_skills=len(all_skills)
    )

@router.get("/search", response_model=List[str])
async def search_skills(
    q: str = Query("", description="Prefix or keyword to search canonical skills")
):
    """
    Autocomplete search across canonical skills for fast user input chips.
    """
    if not q or not q.strip():
        return get_all_canonical_skills()[:25]
        
    q_lower = q.strip().lower()
    all_skills = get_all_canonical_skills()
    matched = [s for s in all_skills if q_lower in s.lower()]
    # Sort by exact prefix first
    matched.sort(key=lambda s: (not s.lower().startswith(q_lower), len(s)))
    return matched[:20]

@router.post("/extract", response_model=SkillExtractResponse)
async def extract_skills_from_text(request: SkillExtractRequest):
    """
    Extract structured canonical technical skills from arbitrary text snippet or resume text.
    """
    skills = extract_skills(request.text)
    return SkillExtractResponse(
        skills_extracted=skills,
        total_found=len(skills)
    )
