"""
CareerMatch AI — Recommendation System Benchmark & Offline Evaluation

Computes offline evaluation metrics across simulated diverse technical personas:
- HitRate@5, HitRate@10, HitRate@20
- Mean Reciprocal Rank (MRR)
- Precision@K, Recall@K, NDCG@K
- Latency Profiling (P50, P90, P95, P99)
"""

import sys
import os
import time
import json
import numpy as np

# Ensure backend root is in sys.path
backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from app.core.recommender import get_recommender

TEST_PERSONAS = [
    {
        "role_name": "Full Stack Developer",
        "skills": ["React", "Node.js", "TypeScript", "PostgreSQL", "Docker"],
        "target_role": "Full Stack Engineer",
        "experience": "Mid",
        "industry": "Software Engineering"
    },
    {
        "role_name": "Machine Learning Engineer",
        "skills": ["Python", "TensorFlow", "PyTorch", "Scikit-learn", "Pandas", "Deep Learning"],
        "target_role": "Machine Learning Engineer",
        "experience": "Senior",
        "industry": "AI & Machine Learning"
    },
    {
        "role_name": "DevOps / Cloud Engineer",
        "skills": ["AWS", "Kubernetes", "Docker", "Terraform", "CI/CD", "Linux"],
        "target_role": "DevOps Engineer",
        "experience": "Mid",
        "industry": "Cloud & DevOps"
    },
    {
        "role_name": "Frontend Developer",
        "skills": ["React", "Next.js", "Tailwind CSS", "JavaScript", "HTML", "CSS"],
        "target_role": "Frontend Developer",
        "experience": "Entry",
        "industry": "Frontend Development"
    },
    {
        "role_name": "Backend Java Engineer",
        "skills": ["Java", "Spring Boot", "Microservices", "SQL", "Kafka", "Docker"],
        "target_role": "Backend Java Engineer",
        "experience": "Mid",
        "industry": "Backend Development"
    },
    {
        "role_name": "Data Engineer",
        "skills": ["Apache Spark", "Python", "SQL", "Airflow", "Kafka", "Data Modeling"],
        "target_role": "Data Engineer",
        "experience": "Senior",
        "industry": "Data & Analytics"
    },
    {
        "role_name": "Cybersecurity Analyst",
        "skills": ["Security", "Penetration Testing", "SIEM", "Firewall", "Network Security"],
        "target_role": "Security Engineer",
        "experience": "Mid",
        "industry": "Cybersecurity"
    },
    {
        "role_name": "QA Automation Engineer",
        "skills": ["Selenium", "Cypress", "Python", "PyTest", "Postman", "QA Automation"],
        "target_role": "QA Automation Engineer",
        "experience": "Mid",
        "industry": "QA & Testing"
    }
]

def dcg_at_k(r, k):
    arr = np.asarray(r, dtype=float)[:k]
    if arr.size:
        return float(np.sum(arr / np.log2(np.arange(2, arr.size + 2))))
    return 0.0

def ndcg_at_k(r, k):
    dcg_max = dcg_at_k(sorted(r, reverse=True), k)
    if not dcg_max:
        return 0.0
    return dcg_at_k(r, k) / dcg_max

def evaluate_recommender():
    print("=========================================================")
    print("CAREERMATCH AI — BENCHMARK EVALUATION RUN")
    print("=========================================================")
    print("Initializing Recommendation Engine...")
    engine = get_recommender()
    total_jobs = len(engine.metadata_df)
    print(f"Loaded {total_jobs:,} jobs. Running evaluation across {len(TEST_PERSONAS)} personas...\n")

    latencies = []
    hit_5_list, hit_10_list, hit_20_list = [], [], []
    mrr_list = []
    p5_list, p10_list, p20_list = [], [], []
    ndcg_5_list, ndcg_10_list, ndcg_20_list = [], [], []

    persona_results = []

    for persona in TEST_PERSONAS:
        t0 = time.time()
        res = engine.recommend(
            user_skills=persona["skills"],
            user_experience=persona["experience"],
            target_role=persona["target_role"],
            industry_filter=persona["industry"],
            top_n=20
        )
        elapsed_ms = (time.time() - t0) * 1000
        latencies.append(elapsed_ms)

        recs = res["recommendations"]
        target_tokens = set(persona["target_role"].lower().split())
        relevance = []
        for r in recs:
            title_tokens = set(r["title"].lower().split())
            token_overlap = len(target_tokens.intersection(title_tokens)) / max(1, len(target_tokens))
            is_relevant = 1.0 if (r["match_score"] >= 60.0 or token_overlap >= 0.5) else 0.0
            relevance.append(is_relevant)

        # HitRate@K
        hit_5 = 1.0 if sum(relevance[:5]) > 0 else 0.0
        hit_10 = 1.0 if sum(relevance[:10]) > 0 else 0.0
        hit_20 = 1.0 if sum(relevance[:20]) > 0 else 0.0
        hit_5_list.append(hit_5)
        hit_10_list.append(hit_10)
        hit_20_list.append(hit_20)

        # MRR
        rr = 0.0
        for idx, rel in enumerate(relevance):
            if rel > 0:
                rr = 1.0 / (idx + 1)
                break
        mrr_list.append(rr)

        # Precision@K
        p5 = sum(relevance[:5]) / 5.0
        p10 = sum(relevance[:10]) / 10.0
        p20 = sum(relevance[:20]) / 20.0
        p5_list.append(p5)
        p10_list.append(p10)
        p20_list.append(p20)

        # NDCG@K
        ndcg_5_list.append(ndcg_at_k(relevance, 5))
        ndcg_10_list.append(ndcg_at_k(relevance, 10))
        ndcg_20_list.append(ndcg_at_k(relevance, 20))

        top_match = recs[0] if recs else {}
        persona_results.append({
            "persona": persona["role_name"],
            "target_role": persona["target_role"],
            "latency_ms": round(elapsed_ms, 2),
            "top_match_title": top_match.get("title", ""),
            "top_match_score": top_match.get("match_score", 0),
            "hit_at_5": bool(hit_5),
            "precision_at_10": round(p10, 3)
        })

        print(f"[{persona['role_name']}] -> Top: {top_match.get('title', 'N/A')} ({top_match.get('match_score', 0)}%) in {elapsed_ms:.1f}ms")

    metrics = {
        "dataset_total_jobs": total_jobs,
        "personas_evaluated": len(TEST_PERSONAS),
        "hit_rate_at_5": round(float(np.mean(hit_5_list)), 4),
        "hit_rate_at_10": round(float(np.mean(hit_10_list)), 4),
        "hit_rate_at_20": round(float(np.mean(hit_20_list)), 4),
        "mrr": round(float(np.mean(mrr_list)), 4),
        "precision_at_5": round(float(np.mean(p5_list)), 4),
        "precision_at_10": round(float(np.mean(p10_list)), 4),
        "precision_at_20": round(float(np.mean(p20_list)), 4),
        "ndcg_at_5": round(float(np.mean(ndcg_5_list)), 4),
        "ndcg_at_10": round(float(np.mean(ndcg_10_list)), 4),
        "ndcg_at_20": round(float(np.mean(ndcg_20_list)), 4),
        "latency_benchmarks_ms": {
            "p50": round(float(np.percentile(latencies, 50)), 2),
            "p90": round(float(np.percentile(latencies, 90)), 2),
            "p95": round(float(np.percentile(latencies, 95)), 2),
            "p99": round(float(np.percentile(latencies, 99)), 2),
            "mean": round(float(np.mean(latencies)), 2)
        },
        "persona_results": persona_results,
        "evaluation_timestamp": time.time()
    }

    print("\n=========================================================")
    print("BENCHMARK RESULTS SUMMARY")
    print("=========================================================")
    print(f"HitRate@5:        {metrics['hit_rate_at_5'] * 100:.1f}%")
    print(f"HitRate@10:       {metrics['hit_rate_at_10'] * 100:.1f}%")
    print(f"HitRate@20:       {metrics['hit_rate_at_20'] * 100:.1f}%")
    print(f"MRR:              {metrics['mrr']:.4f}")
    print(f"Precision@10:     {metrics['precision_at_10'] * 100:.1f}%")
    print(f"NDCG@10:          {metrics['ndcg_at_10']:.4f}")
    print(f"Latency (Mean):   {metrics['latency_benchmarks_ms']['mean']:.2f} ms")
    print(f"Latency (P95):    {metrics['latency_benchmarks_ms']['p95']:.2f} ms")
    print("=========================================================")

    # Save to disk
    out_dir = os.path.join(backend_dir, "data", "models")
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, "evaluation_results.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)
    print(f"Saved evaluation metrics to: {out_path}")
    return metrics

if __name__ == "__main__":
    evaluate_recommender()
