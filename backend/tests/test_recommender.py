import pytest
from app.core.recommender import RecommendationEngine

@pytest.fixture(scope="module")
def recommender():
    engine = RecommendationEngine()
    engine.load()
    return engine

def test_recommender_initialization(recommender):
    assert recommender.is_loaded is True
    assert recommender.metadata_df is not None
    assert len(recommender.metadata_df) > 100000

def test_recommender_output_structure(recommender):
    result = recommender.recommend(
        user_skills=["Python", "SQL", "Docker"],
        user_experience="Mid",
        target_role="Backend Developer",
        top_n=5
    )
    
    assert "user_profile" in result
    assert "summary" in result
    assert "recommendations" in result
    assert "skill_gap_analysis" in result
    
    assert len(result["recommendations"]) == 5
    first_rec = result["recommendations"][0]
    
    # Verify required keys
    assert "job_id" in first_rec
    assert "title" in first_rec
    assert "company" in first_rec
    assert "match_score" in first_rec
    assert "matched_skills" in first_rec
    assert "missing_skills" in first_rec
    assert "score_breakdown" in first_rec
    
    assert 0.0 <= first_rec["match_score"] <= 100.0

def test_recommender_with_industry_filter(recommender):
    result = recommender.recommend(
        user_skills=["Python", "Pandas", "PyTorch"],
        industry_filter="AI & Machine Learning",
        top_n=5
    )
    
    assert len(result["recommendations"]) > 0
    for rec in result["recommendations"]:
        assert rec["industry"].lower() == "ai & machine learning"

def test_recommender_with_custom_weights(recommender):
    weights = {"tfidf": 0.10, "skill": 0.70, "title": 0.10, "preference": 0.10}
    result = recommender.recommend(
        user_skills=["Python", "Django", "PostgreSQL"],
        weights=weights,
        top_n=5
    )
    assert len(result["recommendations"]) > 0
