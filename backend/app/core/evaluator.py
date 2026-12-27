import numpy as np
from typing import List, Dict, Any

def hit_rate_at_k(relevance_list: List[float], k: int) -> float:
    """Returns 1.0 if at least one relevant item is in top-k, else 0.0."""
    return 1.0 if sum(relevance_list[:k]) > 0 else 0.0

def mean_reciprocal_rank(relevance_lists: List[List[float]]) -> float:
    """Computes Mean Reciprocal Rank (MRR) across multiple evaluation queries."""
    rrs = []
    for rel in relevance_lists:
        found = False
        for idx, val in enumerate(rel):
            if val > 0:
                rrs.append(1.0 / (idx + 1))
                found = True
                break
        if not found:
            rrs.append(0.0)
    return float(np.mean(rrs)) if rrs else 0.0

def precision_at_k(relevance_list: List[float], k: int) -> float:
    """Computes Precision@K: (number of relevant items in top-k) / k."""
    return float(sum(relevance_list[:k]) / max(1, k))

def dcg_at_k(r: List[float], k: int) -> float:
    arr = np.asarray(r, dtype=float)[:k]
    if arr.size:
        return float(np.sum(arr / np.log2(np.arange(2, arr.size + 2))))
    return 0.0

def ndcg_at_k(r: List[float], k: int) -> float:
    """Computes Normalized Discounted Cumulative Gain at rank k."""
    dcg_max = dcg_at_k(sorted(r, reverse=True), k)
    if not dcg_max:
        return 0.0
    return float(dcg_at_k(r, k) / dcg_max)
