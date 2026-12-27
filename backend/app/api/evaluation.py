import os
import json
from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/evaluation", tags=["Model Evaluation"])

@router.get("/metrics")
async def get_evaluation_metrics():
    """
    Returns benchmark offline evaluation metrics:
    - HitRate@5, HitRate@10, HitRate@20
    - Mean Reciprocal Rank (MRR)
    - Precision@10, NDCG@10
    - P50, P90, P95, P99 Latency benchmarks across 134,854 jobs
    """
    backend_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    metrics_path = os.path.join(backend_dir, "data", "models", "evaluation_results.json")
    
    if not os.path.exists(metrics_path):
        raise HTTPException(status_code=404, detail="Evaluation results not generated yet. Run scripts/evaluate_model.py first.")
        
    try:
        with open(metrics_path, "r", encoding="utf-8") as f:
            data = json.load(f)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error reading evaluation metrics: {str(e)}")
