from fastapi import APIRouter
from .recommendations import router as recommendations_router, get_skill_gap_analysis
from .jobs import router as jobs_router
from .analytics import router as analytics_router
from .skills import router as skills_router
from .evaluation import router as evaluation_router
from .profile import router as profile_router
from app.schemas.recommendation import SkillGapRequest, SkillGapResponse

api_router = APIRouter(prefix="/api")
api_router.include_router(recommendations_router)
api_router.include_router(jobs_router)
api_router.include_router(analytics_router)
api_router.include_router(skills_router)
api_router.include_router(evaluation_router)
api_router.include_router(profile_router)

# Direct alias for /api/skill-gap
api_router.add_api_route(
    "/skill-gap",
    get_skill_gap_analysis,
    methods=["POST"],
    response_model=SkillGapResponse,
    tags=["Recommendations"],
    summary="Direct skill gap analysis endpoint"
)
