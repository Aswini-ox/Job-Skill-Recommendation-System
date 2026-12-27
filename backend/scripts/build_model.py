import os
import sys

backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from scripts.train_vectorizer import train_tfidf_vectorizer

if __name__ == "__main__":
    train_tfidf_vectorizer()
