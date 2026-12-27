import os
import sys
import time
import joblib
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer

# Add backend root to sys.path
backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from app.core.vectorizer import JobVectorizer, MODELS_DIR, VECTORIZER_PATH, MATRIX_PATH

PROCESSED_CSV_PATH = os.path.join(backend_dir, "data", "processed", "jobs_cleaned.csv")
METADATA_PARQUET_PATH = os.path.join(MODELS_DIR, "job_metadata.parquet")

def train():
    print("=========================================================")
    print("CAREERMATCH AI — TF-IDF VECTORIZER TRAINING")
    print("=========================================================")
    
    if not os.path.exists(PROCESSED_CSV_PATH):
        raise FileNotFoundError(f"Cleaned dataset not found at {PROCESSED_CSV_PATH}. Run preprocess.py first.")
    
    print(f"\n[1/4] Loading cleaned dataset from {PROCESSED_CSV_PATH}...")
    t0 = time.time()
    df = pd.read_csv(PROCESSED_CSV_PATH, low_memory=False)
    print(f"-> Loaded {len(df):,} job records in {time.time() - t0:.2f}s.")
    
    # Fill any null content_clean
    df['content_clean'] = df['content_clean'].fillna(df['title'].fillna('') + ' ' + df['description'].fillna(''))
    corpus = df['content_clean'].astype(str).tolist()
    
    print("\n[2/4] Fitting JobVectorizer (TF-IDF with custom technical token pattern)...")
    t1 = time.time()
    job_vec = JobVectorizer(max_features=10000, ngram_range=(1, 2))
    tfidf_matrix = job_vec.fit_transform(corpus)
    fit_time = time.time() - t1
    print(f"-> Fitted TF-IDF matrix with shape {tfidf_matrix.shape} in {fit_time:.2f}s.")
    
    # Calculate sparsity
    nnz = tfidf_matrix.nnz
    total_elements = tfidf_matrix.shape[0] * tfidf_matrix.shape[1]
    sparsity = 100.0 * (1.0 - (nnz / total_elements))
    density = 100.0 * (nnz / total_elements)
    print(f"-> Non-zero elements: {nnz:,} | Sparsity: {sparsity:.2f}% (Density: {density:.2f}%)")
    
    print("\n[3/4] Saving vectorizer and TF-IDF matrix...")
    job_vec.save(VECTORIZER_PATH)
    joblib.dump(tfidf_matrix, MATRIX_PATH)
    print(f"Saved TF-IDF matrix to: {MATRIX_PATH}")
    
    print("\n[4/4] Saving metadata parquet for high-speed sub-millisecond retrieval...")
    metadata_cols = [
        'id', 'title', 'company', 'location', 'work_type',
        'employment_type', 'experience_level', 'education',
        'salary_min', 'salary_max', 'salary_currency',
        'skills_extracted', 'industry', 'posted_date', 'url'
    ]
    # Ensure all columns exist
    for col in metadata_cols:
        if col not in df.columns:
            df[col] = None
            
    df_metadata = df[metadata_cols].copy()
    try:
        df_metadata.to_parquet(METADATA_PARQUET_PATH, index=False)
        print(f"Saved metadata parquet to: {METADATA_PARQUET_PATH}")
    except Exception as e:
        # Fallback to feather or joblib if pyarrow is not installed
        fallback_path = os.path.join(MODELS_DIR, "job_metadata.joblib")
        joblib.dump(df_metadata, fallback_path)
        print(f"Saved metadata fallback to: {fallback_path}")
        
    print("\n=== TF-IDF VOCABULARY METRICS ===")
    vocab = job_vec.vectorizer.vocabulary_
    print(f"Total Vocabulary Size: {len(vocab):,} terms")
    
    # Sample top technical terms preserved
    tech_check = ['c++', 'c#', '.net', 'node.js', 'react', 'python', 'docker', 'kubernetes', 'aws', 'sql', 'typescript']
    print("\nTechnical Token Preservation Check:")
    for term in tech_check:
        present = term in vocab
        idx = vocab.get(term, "N/A")
        print(f"  {term:<15} -> {'[PRESERVED] (feature index ' + str(idx) + ')' if present else '[MISSING]'}")
        
    print("=========================================================\n")
    print("TF-IDF Vectorizer Training Complete!")

if __name__ == "__main__":
    train()
