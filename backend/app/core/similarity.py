import numpy as np
import pandas as pd
from typing import List, Tuple, Set
from sklearn.metrics.pairwise import cosine_similarity

def compute_cosine_similarity(user_vector, job_matrix) -> np.ndarray:
    """
    Computes cosine similarity between sparse user vector and sparse job matrix.
    """
    sim = cosine_similarity(user_vector, job_matrix)
    return sim.flatten()

def compute_jaccard_similarity(set1: Set[str], set2: Set[str]) -> float:
    """
    Computes Jaccard similarity score between two skill sets: |A ∩ B| / |A ∪ B|.
    """
    if not set1 and not set2:
        return 1.0
    if not set1 or not set2:
        return 0.0
    intersection = len(set1.intersection(set2))
    union = len(set1.union(set2))
    return float(intersection / union) if union > 0 else 0.0

def compute_dice_similarity(set1: Set[str], set2: Set[str]) -> float:
    """
    Computes Dice coefficient: 2 * |A ∩ B| / (|A| + |B|).
    """
    if not set1 and not set2:
        return 1.0
    if not set1 or not set2:
        return 0.0
    intersection = len(set1.intersection(set2))
    return float(2 * intersection / (len(set1) + len(set2)))

def get_top_k(scores: np.ndarray, k: int, metadata_df: pd.DataFrame) -> pd.DataFrame:
    """
    Returns top-k records from metadata_df sorted by descending similarity scores.
    """
    k = min(k, len(scores))
    top_indices = np.argpartition(scores, -k)[-k:]
    sorted_top_indices = top_indices[np.argsort(-scores[top_indices])]
    
    res = metadata_df.iloc[sorted_top_indices].copy()
    res['similarity_score'] = scores[sorted_top_indices]
    return res
