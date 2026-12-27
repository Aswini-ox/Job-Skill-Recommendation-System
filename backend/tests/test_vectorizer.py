import pytest
import os
import numpy as np
from app.core.vectorizer import JobVectorizer, TECH_TOKEN_PATTERN

def test_vectorizer_fit_and_transform():
    corpus = [
        "Senior Python Developer with FastAPI and Docker experience",
        "React Frontend Engineer specializing in TypeScript and Tailwind CSS",
        "Data Scientist working with PyTorch, Scikit-learn, and SQL"
    ]
    vec = JobVectorizer(max_features=100, ngram_range=(1, 2))
    matrix = vec.fit_transform(corpus)
    
    assert vec.is_fitted is True
    assert matrix.shape[0] == 3
    assert matrix.shape[1] <= 100
    
    # Transform test query
    query = ["Python FastAPI developer"]
    query_vec = vec.transform(query)
    assert query_vec.shape[0] == 1
    assert query_vec.shape[1] == matrix.shape[1]

def test_vectorizer_preserves_tokens():
    corpus = ["Node.js developer with Docker, Kubernetes, and AWS"]
    vec = JobVectorizer(max_features=50, ngram_range=(1, 1))
    vec.fit(corpus)
    vocab = vec.vectorizer.vocabulary_
    
    assert "node.js" in vocab
    assert "docker" in vocab
    assert "kubernetes" in vocab
    assert "aws" in vocab
