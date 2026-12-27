import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"
    assert "api_endpoints" in data

def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["jobs_indexed"] > 100000
    assert data["models_loaded"] is True

def test_recommend_endpoint():
    payload = {
        "skills": ["Python", "Docker", "AWS", "SQL"],
        "experience_level": "Mid",
        "target_role": "Backend Engineer",
        "top_n": 5
    }
    response = client.post("/api/recommend", json=payload)
    assert response.status_code == 200
    data = response.json()
    
    assert "user_profile" in data
    assert "summary" in data
    assert "recommendations" in data
    assert "skill_gap_analysis" in data
    assert len(data["recommendations"]) == 5
    
    rec = data["recommendations"][0]
    assert "title" in rec
    assert "company" in rec
    assert "match_score" in rec
    assert "matched_skills" in rec
    assert "missing_skills" in rec

def test_skill_gap_endpoint():
    payload = {
        "user_skills": ["JavaScript", "HTML", "CSS"],
        "target_role": "Frontend Engineer"
    }
    response = client.post("/api/skill-gap", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "user_skills" in data
    assert "top_missing_skills" in data
    assert "learning_roadmap" in data

def test_jobs_list_endpoint():
    response = client.get("/api/jobs?page=1&page_size=10&industry=Software%20Engineering")
    assert response.status_code == 200
    data = response.json()
    assert "total" in data
    assert "items" in data
    assert len(data["items"]) == 10
    assert data["page"] == 1

def test_analytics_overview_endpoint():
    response = client.get("/api/analytics/overview")
    assert response.status_code == 200
    data = response.json()
    assert "total_jobs" in data
    assert "top_skills" in data
    assert "industry_distribution" in data
    assert "experience_distribution" in data
    assert "work_type_distribution" in data
    assert len(data["top_skills"]) > 0

def test_skills_taxonomy_endpoint():
    response = client.get("/api/skills/taxonomy")
    assert response.status_code == 200
    data = response.json()
    assert "categories" in data
    assert "all_skills" in data
    assert "Programming" in data["categories"]
    assert "Python" in data["all_skills"]

def test_skills_search_endpoint():
    response = client.get("/api/skills/search?q=py")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert any("python" in s.lower() or "pytest" in s.lower() or "pytorch" in s.lower() for s in data)

def test_skills_extract_endpoint():
    payload = {"text": "Looking for a full stack engineer skilled in React, TypeScript, Node.js, and Docker."}
    response = client.post("/api/skills/extract", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "React" in data["skills_extracted"]
    assert "TypeScript" in data["skills_extracted"]
    assert "Node.js" in data["skills_extracted"]
    assert "Docker" in data["skills_extracted"]


def test_evaluation_metrics_endpoint():
    response = client.get("/api/evaluation/metrics")
    assert response.status_code == 200
    data = response.json()
    assert "hit_rate_at_10" in data
    assert "mrr" in data
    assert "ndcg_at_10" in data
    assert "latency_benchmarks_ms" in data
    assert data["hit_rate_at_10"] >= 0.8
