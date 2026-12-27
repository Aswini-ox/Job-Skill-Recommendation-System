import time
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.api import api_router
from app.core.recommender import get_recommender

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifecycle manager.
    Pre-warms and caches the ML recommendation engine and TF-IDF matrix
    on server startup for 0ms cold-start latency.
    """
    print("=========================================================")
    print("CAREERMATCH AI — FASTAPI SERVER INITIALIZATION")
    print("=========================================================")
    print("Pre-warming RecommendationEngine and ML models...")
    t0 = time.time()
    try:
        engine = get_recommender()
        print(f"ML Models & Job Index Ready! Total Jobs: {len(engine.metadata_df):,} in {time.time() - t0:.2f}s.")
    except Exception as e:
        print(f"Warning: Model pre-warming encountered an issue: {e}")
    print("=========================================================")
    yield
    print("Shutting down CareerMatch AI FastAPI server...")

app = FastAPI(
    title="CareerMatch AI — Job & Skill Recommendation Engine",
    description="Production-grade AI-powered job recommendation and skill gap analysis API.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Configure CORS for Frontend Integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for local dev (http://localhost:5173, etc.)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Request Timing Middleware
@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = (time.time() - start_time) * 1000
    response.headers["X-Process-Time-Ms"] = f"{process_time:.2f}"
    return response

# Include API Routers
app.include_router(api_router)

@app.get("/", tags=["Health"])
async def root():
    return {
        "app": "CareerMatch AI",
        "status": "online",
        "version": "1.0.0",
        "docs": "/docs",
        "api_endpoints": {
            "recommend": "/api/recommend",
            "recommend_resume": "/api/recommend/resume",
            "skill_gap": "/api/skill-gap",
            "jobs": "/api/jobs",
            "analytics": "/api/analytics/overview",
            "skills": "/api/skills/taxonomy"
        }
    }

@app.get("/api/health", tags=["Health"])
async def health_check():
    engine = get_recommender()
    return {
        "status": "healthy",
        "jobs_indexed": len(engine.metadata_df) if engine.metadata_df is not None else 0,
        "models_loaded": engine.is_loaded,
        "timestamp": time.time()
    }
