import re
from typing import List, Tuple, Dict, Optional

# Set of tech terms that must not be altered during text processing
PRESERVE_TERMS = {
    "python", "c++", "c#", ".net", "node.js", "react", "next.js", "vue.js", "sql", "mysql",
    "postgresql", "mongodb", "aws", "gcp", "azure", "docker", "kubernetes", "tensorflow", "pytorch",
    "scikit-learn", "github", "linux", "html", "css", "java", "typescript", "javascript", "golang",
    "graphql", "rest api", "ci/cd", "spring boot", "ruby on rails"
}

_HTML_TAG_RE = re.compile(r'<[^>]+>')
_URL_RE = re.compile(r'https?://\S+|www\.\S+')
_WHITESPACE_RE = re.compile(r'\s+')

def clean_html(text: str) -> str:
    """Removes HTML markup tags."""
    return _HTML_TAG_RE.sub(' ', text or '')

def clean_urls(text: str) -> str:
    """Removes URLs and web links."""
    return _URL_RE.sub(' ', text or '')

def normalize_whitespace(text: str) -> str:
    """Normalizes multiple consecutive whitespace characters into a single space."""
    return _WHITESPACE_RE.sub(' ', text or '').strip()

def protect_tech_terms(text: str) -> Tuple[str, Dict[str, str]]:
    """
    Replaces preserved technical terms with unique placeholder tokens to prevent
    accidental modification by standard text tokenizers.
    """
    replacement_map = {}
    if not text:
        return "", replacement_map
        
    modified_text = text
    counter = 0
    # Match symbols and multi-word terms first
    sorted_terms = sorted(PRESERVE_TERMS, key=len, reverse=True)
    for term in sorted_terms:
        # Case-insensitive term boundary
        pattern = re.compile(r'(?i)(?:|(?<=\W))' + re.escape(term) + r'(?=\W|$)')
        if pattern.search(modified_text):
            placeholder = f"__TECH_TOKEN_{counter}__"
            replacement_map[placeholder] = term
            modified_text = pattern.sub(placeholder, modified_text)
            counter += 1
            
    return modified_text, replacement_map

def restore_tech_terms(text: str, replacement_map: Dict[str, str]) -> str:
    """Restores placeholder tokens back to their original technical terms."""
    res = text
    for placeholder, term in replacement_map.items():
        res = res.replace(placeholder, term)
        res = res.replace(placeholder.lower(), term)
    return res

def remove_punctuation(text: str) -> str:
    """Removes punctuation while keeping technical placeholders."""
    return re.sub(r'[^a-zA-Z0-9_\s]', ' ', text)

def tokenize(text: str) -> List[str]:
    """Tokenizes text into word tokens."""
    return text.split()

# Common English stopwords
STOPWORDS = {
    "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are",
    "aren't", "as", "at", "be", "because", "been", "before", "being", "below", "between", "both",
    "but", "by", "can't", "cannot", "could", "couldn't", "did", "didn't", "do", "does", "doesn't",
    "doing", "don't", "down", "during", "each", "few", "for", "from", "further", "had", "hadn't",
    "has", "hasn't", "have", "haven't", "having", "he", "he'd", "he'll", "he's", "her", "here",
    "here's", "hers", "herself", "him", "himself", "his", "how", "how's", "i", "i'd", "i'll", "i'm",
    "i've", "if", "in", "into", "is", "isn't", "it", "it's", "its", "itself", "let's", "me", "more",
    "most", "mustn't", "my", "myself", "no", "nor", "not", "of", "off", "on", "once", "only", "or",
    "other", "ought", "our", "ours", "ourselves", "out", "over", "own", "same", "shan't", "she",
    "she'd", "she'll", "she's", "should", "shouldn't", "so", "some", "such", "than", "that", "that's",
    "the", "their", "theirs", "them", "themselves", "then", "there", "there's", "these", "they",
    "they'd", "they'll", "they're", "they've", "this", "those", "through", "to", "too", "under",
    "until", "up", "very", "was", "wasn't", "we", "we'd", "we'll", "we're", "we've", "were",
    "weren't", "what", "what's", "when", "when's", "where", "where's", "which", "while", "who",
    "who's", "whom", "why", "why's", "with", "won't", "would", "wouldn't", "you", "you'd", "you'll",
    "you're", "you've", "your", "yours", "yourself", "yourselves"
}

def remove_stopwords(tokens: List[str]) -> List[str]:
    """Filters out English stopwords."""
    return [t for t in tokens if t.lower() not in STOPWORDS and len(t) > 1]

def preprocess_text(text: str) -> str:
    """
    Complete NLP text cleaning pipeline preserving technical tokens and acronyms.
    """
    if not text:
        return ""
    text_clean = clean_html(text)
    text_clean = clean_urls(text_clean)
    protected, rep_map = protect_tech_terms(text_clean)
    protected = remove_punctuation(protected)
    tokens = tokenize(protected)
    tokens_no_stop = remove_stopwords(tokens)
    cleaned = " ".join(tokens_no_stop).lower()
    restored = restore_tech_terms(cleaned, rep_map)
    return normalize_whitespace(restored)

def preprocess_batch(texts: List[str]) -> List[str]:
    """Processes a batch of texts sequentially."""
    return [preprocess_text(t) for t in texts]
