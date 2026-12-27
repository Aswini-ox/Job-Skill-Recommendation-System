"""
CareerMatch AI — Canonical Skill Extractor Module

Extracts structured technical skills from unstructured text and raw skill strings
using a curated canonical vocabulary and regex with word boundary protections.
"""

import re
import json
from typing import List, Dict, Set, Optional, Union

# Canonical Skill Taxonomy grouped by domain category
SKILLS_VOCABULARY: Dict[str, List[str]] = {
    "Programming": [
        "Python", "Java", "JavaScript", "TypeScript", "C", "C++", "C#", ".NET",
        "Go", "Rust", "PHP", "Ruby", "Swift", "Kotlin", "Scala", "R", "Dart",
        "MATLAB", "Perl", "Bash", "Shell", "PowerShell", "Solidity"
    ],
    "Frontend": [
        "HTML", "CSS", "React", "Next.js", "Vue.js", "Angular", "Svelte",
        "Tailwind CSS", "Bootstrap", "Redux", "GraphQL", "Webpack", "Vite",
        "Sass", "jQuery", "Material UI", "Chakra UI"
    ],
    "Backend": [
        "Node.js", "Express", "Django", "Flask", "FastAPI", "Spring Boot",
        "Ruby on Rails", "ASP.NET", "Laravel", "NestJS", "Fastify", "Koa",
        "gRPC", "REST API", "Microservices", "GraphQL API", "Celery", "RabbitMQ", "Kafka"
    ],
    "Data": [
        "SQL", "MySQL", "PostgreSQL", "MongoDB", "Redis", "Elasticsearch",
        "Pandas", "NumPy", "Apache Spark", "Hadoop", "Snowflake", "Databricks",
        "BigQuery", "Hive", "Cassandra", "DynamoDB", "SQLite", "Data Modeling",
        "Data Warehousing", "ETL", "Tableau", "Power BI", "Airflow"
    ],
    "MachineLearning": [
        "Scikit-learn", "TensorFlow", "PyTorch", "Keras", "NLP", "Computer Vision",
        "Deep Learning", "Transformers", "Hugging Face", "LLM", "Generative AI",
        "LangChain", "OpenCV", "XGBoost", "LightGBM", "BERT", "NLTK", "SpaCy",
        "Feature Engineering", "Model Evaluation", "MLOps", "Reinforcement Learning"
    ],
    "Cloud_DevOps": [
        "AWS", "Azure", "GCP", "Google Cloud", "Docker", "Kubernetes",
        "Terraform", "CI/CD", "Jenkins", "GitHub Actions", "GitLab CI",
        "Ansible", "Helm", "Prometheus", "Grafana", "Linux", "Serverless",
        "CloudFormation", "OpenShift", "Nginx"
    ],
    "Cybersecurity": [
        "Security", "Penetration Testing", "SIEM", "SOC", "Vulnerability Management",
        "Cryptography", "IAM", "Firewall", "Network Security", "Ethical Hacking",
        "CISSP", "Zero Trust", "Threat Modeling", "Incident Response"
    ],
    "QA_Testing": [
        "Selenium", "Cypress", "Playwright", "Jest", "Mocha", "PyTest",
        "JUnit", "Postman", "QA Automation", "Unit Testing", "Integration Testing",
        "Regression Testing", "Performance Testing", "Load Testing"
    ],
    "Methodologies_Tools": [
        "Git", "GitHub", "GitLab", "Bitbucket", "Jira", "Confluence",
        "Agile", "Scrum", "Kanban", "Design Patterns", "Clean Code",
        "TDD", "System Design", "OOP"
    ]
}

# Reverse mapping for category lookup
_SKILL_TO_CATEGORY: Dict[str, str] = {}
for category, skills in SKILLS_VOCABULARY.items():
    for skill in skills:
        _SKILL_TO_CATEGORY[skill.lower()] = category

# Pre-compiled high-precision Regex patterns for symbols and multi-word skills
SPECIAL_PATTERNS = [
    ("C++", re.compile(r'(?i)(?:(?:\b|(?<=\W))C\+\+(?=\W|$)|cplusplus\b)')),
    ("C#", re.compile(r'(?i)(?:(?:\b|(?<=\W))C\#(?=\W|$)|csharp\b)')),
    (".NET", re.compile(r'(?i)(?:(?:\b|(?<=\W))\.NET(?=\W|$)|\bdot\s*net\b|\bASP\.NET\b)')),
    ("Node.js", re.compile(r'(?i)\b(?:Node\.js|Nodejs|Node\s+js)\b')),
    ("Next.js", re.compile(r'(?i)\b(?:Next\.js|Nextjs|Next\s+js)\b')),
    ("Vue.js", re.compile(r'(?i)\b(?:Vue\.js|Vuejs|Vue\s+js)\b')),
    ("React", re.compile(r'(?i)\b(?:React\.js|Reactjs|React\s+Native|React)\b')),
    ("Angular", re.compile(r'(?i)\b(?:Angular\.js|Angularjs|Angular)\b')),
    ("Tailwind CSS", re.compile(r'(?i)\b(?:Tailwind\s*CSS|Tailwind)\b')),
    ("Spring Boot", re.compile(r'(?i)\b(?:Spring\s*Boot|SpringBoot)\b')),
    ("Ruby on Rails", re.compile(r'(?i)\b(?:Ruby\s+on\s+Rails|Rails)\b')),
    ("Apache Spark", re.compile(r'(?i)\b(?:Apache\s*Spark|Spark)\b')),
    ("Scikit-learn", re.compile(r'(?i)\b(?:Scikit\-learn|sklearn)\b')),
    ("TensorFlow", re.compile(r'(?i)\b(?:TensorFlow|tf)\b')),
    ("PyTorch", re.compile(r'(?i)\b(?:PyTorch)\b')),
    ("CI/CD", re.compile(r'(?i)\b(?:CI\/CD|CI-CD|continuous\s+integration)\b')),
    ("REST API", re.compile(r'(?i)\b(?:REST\s*APIs?|RESTful)\b')),
    ("Power BI", re.compile(r'(?i)\b(?:Power\s*BI|PowerBI)\b')),
    ("GitHub Actions", re.compile(r'(?i)\b(?:GitHub\s*Actions)\b')),
    ("Unit Testing", re.compile(r'(?i)\b(?:Unit\s*Test(?:ing|s)?)\b')),
    ("System Design", re.compile(r'(?i)\b(?:System\s*Design)\b')),
    ("Generative AI", re.compile(r'(?i)\b(?:Generative\s*AI|GenAI)\b')),
    ("Deep Learning", re.compile(r'(?i)\b(?:Deep\s*Learning)\b')),
    ("Machine Learning", re.compile(r'(?i)\b(?:Machine\s*Learning)\b')),
    ("Computer Vision", re.compile(r'(?i)\b(?:Computer\s*Vision)\b')),
]

_SPECIAL_SKILL_NAMES = {name for name, _ in SPECIAL_PATTERNS}

# Fast single-word lookup dictionary: token_lower -> Canonical Name
_SINGLE_WORD_MAP: Dict[str, str] = {}
for category, skills in SKILLS_VOCABULARY.items():
    for skill in skills:
        if skill not in _SPECIAL_SKILL_NAMES:
            _SINGLE_WORD_MAP[skill.lower()] = skill

_WORD_SPLIT_REGEX = re.compile(r'[^a-zA-Z0-9_\#\+\-]+')

def extract_skills(text: Optional[str] = "", raw_skills: Optional[Union[List[str], str]] = None) -> List[str]:
    """
    Extracts deduplicated, canonical skill names found in input text and/or raw skill lists
    using high-speed O(1) set matching + special multi-word regexes.
    """
    found_skills: Set[str] = set()
    combined_text = text or ""
    
    # If raw skills list or string passed, append it
    if raw_skills:
        if isinstance(raw_skills, list):
            for item in raw_skills:
                combined_text += " " + str(item)
        elif isinstance(raw_skills, str):
            combined_text += " " + raw_skills
            
    if not combined_text.strip():
        return []
    
    # 1. Fast token set intersection with punctuation strip
    raw_tokens = _WORD_SPLIT_REGEX.split(combined_text.lower())
    tokens = {t.strip('.,;:\'\"/\\()[]{}') for t in raw_tokens if t}
    for token in tokens:
        if token in _SINGLE_WORD_MAP:
            found_skills.add(_SINGLE_WORD_MAP[token])
            
    # 2. Multi-word and special patterns
    for skill_name, pattern in SPECIAL_PATTERNS:
        if pattern.search(combined_text):
            found_skills.add(skill_name)
            
    return sorted(list(found_skills))

def get_skill_category(skill: str) -> str:
    """
    Returns the domain category name for a given skill.
    """
    return _SKILL_TO_CATEGORY.get(skill.lower(), "Tools")

def get_all_canonical_skills() -> List[str]:
    """
    Returns all canonical skill names across all categories.
    """
    all_skills = []
    for skills in SKILLS_VOCABULARY.values():
        all_skills.extend(skills)
    return sorted(list(set(all_skills)))
