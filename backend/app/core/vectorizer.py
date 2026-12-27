import os
import re
import joblib
import numpy as np
from typing import Optional, List, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer
from scipy.sparse import csr_matrix

# Regex preserving technical terms: c++, c#, .net, node.js, scikit-learn, etc.
TECH_TOKEN_PATTERN = r'(?u)\b\w[\w+\#\.\-]*\w\b|\b\w\b'

MODELS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "data", "models")
os.makedirs(MODELS_DIR, exist_ok=True)

VECTORIZER_PATH = os.path.join(MODELS_DIR, "tfidf_vectorizer.joblib")
MATRIX_PATH = os.path.join(MODELS_DIR, "tfidf_matrix.joblib")

class JobVectorizer:
    """
    TF-IDF Vectorizer optimized for technical job postings and resumes.
    Preserves programming language symbols and technical terms.
    """
    def __init__(self, max_features: int = 10000, ngram_range: Tuple[int, int] = (1, 2)):
        self.max_features = max_features
        self.ngram_range = ngram_range
        self.vectorizer = TfidfVectorizer(
            max_features=self.max_features,
            ngram_range=self.ngram_range,
            token_pattern=TECH_TOKEN_PATTERN,
            stop_words='english',
            sublinear_tf=True,
            norm='l2'
        )
        self.is_fitted = False

    def fit(self, raw_documents: List[str]) -> "JobVectorizer":
        """Fits the TF-IDF vectorizer on a corpus of text documents."""
        self.vectorizer.fit(raw_documents)
        self.is_fitted = True
        return self

    def transform(self, raw_documents: List[str]) -> csr_matrix:
        """Transforms documents into sparse TF-IDF vectors."""
        if not self.is_fitted:
            raise ValueError("JobVectorizer must be fitted before transforming documents.")
        return self.vectorizer.transform(raw_documents)

    def fit_transform(self, raw_documents: List[str]) -> csr_matrix:
        """Fits vectorizer and transforms documents in one pass."""
        matrix = self.vectorizer.fit_transform(raw_documents)
        self.is_fitted = True
        return matrix

    def save(self, filepath: Optional[str] = None):
        """Serializes the fitted vectorizer to disk."""
        target = filepath or VECTORIZER_PATH
        joblib.dump(self.vectorizer, target)
        print(f"Saved TF-IDF Vectorizer to: {target}")

    @classmethod
    def load(cls, filepath: Optional[str] = None) -> "JobVectorizer":
        """Loads a serialized TF-IDF vectorizer from disk."""
        target = filepath or VECTORIZER_PATH
        if not os.path.exists(target):
            raise FileNotFoundError(f"Vectorizer file not found at {target}. Run train_vectorizer.py first.")
        instance = cls()
        instance.vectorizer = joblib.load(target)
        instance.is_fitted = True
        return instance

_global_vectorizer: Optional[JobVectorizer] = None

def get_vectorizer() -> JobVectorizer:
    """Singleton helper to access cached vectorizer in FastAPI backend."""
    global _global_vectorizer
    if _global_vectorizer is None:
        _global_vectorizer = JobVectorizer.load()
    return _global_vectorizer
