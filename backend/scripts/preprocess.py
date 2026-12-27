import os
import sys
import re
import json
import hashlib
import pandas as pd
from tqdm import tqdm
from concurrent.futures import ProcessPoolExecutor

# Add backend root to sys.path
backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from app.core.skill_extractor import extract_skills

# Paths
root_dir = os.path.dirname(backend_dir)
raw_dataset_dir = os.path.join(root_dir, "dataset")
processed_dir = os.path.join(backend_dir, "data", "processed")
os.makedirs(processed_dir, exist_ok=True)

output_csv_path = os.path.join(processed_dir, "jobs_cleaned.csv")

# Tech role filtering keywords
TECH_KEYWORDS = [
    "software", "developer", "engineer", "programmer", "data scientist", "data analyst",
    "machine learning", "ai ", "artificial intelligence", "backend", "frontend", "full stack",
    "fullstack", "devops", "cloud", "cybersecurity", "security engineer", "database", "qa ",
    "quality assurance", "test engineer", "web developer", "mobile developer", "ios", "android",
    "architect", "sysadmin", "systems administrator", "network engineer", "solutions architect",
    "deep learning", "nlp", "computer vision", "business intelligence", "data engineer",
    "site reliability", "sre", "technical lead", "tech lead", "it specialist", "it analyst",
    "cloud engineer", "devops engineer", "python", "java", "react", "golang", "rust", ".net",
    "c++", "c#", "node", "sql", "aws", "azure", "docker", "kubernetes"
]

TECH_REGEX = re.compile(r'\b(?:' + '|'.join([re.escape(k.strip()) for k in TECH_KEYWORDS]) + r')\b', re.IGNORECASE)

# Fast text cleaning regexes
HTML_TAG_REGEX = re.compile(r'<[^>]+>')
URL_REGEX = re.compile(r'https?://\S+|www\.\S+')
WHITESPACE_REGEX = re.compile(r'\s+')

ABBR_MAP = {
    'sr': 'Senior',
    'jr': 'Junior',
    'eng': 'Engineer',
    'dev': 'Developer',
    'mgr': 'Manager',
    'tech': 'Technology',
    'app': 'Application',
    'apps': 'Applications',
    'admin': 'Administrator',
    'qa': 'Quality Assurance',
    'ml': 'Machine Learning',
    'ai': 'Artificial Intelligence',
    'sre': 'Site Reliability Engineer',
    'fs': 'Full Stack'
}
ABBR_REGEX = re.compile(r'\b(' + '|'.join(re.escape(k) for k in ABBR_MAP.keys()) + r')\.?\b', re.IGNORECASE)

def clean_text(text: str) -> str:
    """Removes HTML, URLs, and normalizes whitespace."""
    if not isinstance(text, str) or not text.strip():
        return ""
    text = HTML_TAG_REGEX.sub(' ', text)
    text = URL_REGEX.sub(' ', text)
    return WHITESPACE_REGEX.sub(' ', text).strip()

def clean_title(title: str) -> str:
    """Standardizes job title strings and expands abbreviations in one pass."""
    if not isinstance(title, str) or not title.strip():
        return "Unknown Role"
    cleaned = clean_text(title)
    cleaned = ABBR_REGEX.sub(lambda m: ABBR_MAP.get(m.group(1).lower(), m.group(0)), cleaned)
    return WHITESPACE_REGEX.sub(' ', cleaned).strip()

def normalize_experience(level_str: str) -> str:
    """Maps raw seniority strings to standard experience levels."""
    if not isinstance(level_str, str):
        return "Not Specified"
    l_lower = level_str.lower()
    if "entry" in l_lower or "intern" in l_lower or "associate" in l_lower or "junior" in l_lower:
        return "Entry"
    elif "mid" in l_lower or "intermediate" in l_lower:
        return "Mid"
    elif "senior" in l_lower or "lead" in l_lower or "principal" in l_lower or "staff" in l_lower:
        return "Senior"
    elif "director" in l_lower or "executive" in l_lower or "vp" in l_lower or "chief" in l_lower or "head" in l_lower:
        return "Executive"
    return "Not Specified"

def normalize_work_type(type_str: str, location_str: str = "") -> str:
    """Maps work arrangement to Remote / Hybrid / On-site."""
    combined = f"{str(type_str)} {str(location_str)}".lower()
    if "remote" in combined or "telecommute" in combined or "work from home" in combined or "wfh" in combined:
        return "Remote"
    elif "hybrid" in combined or "flexible" in combined:
        return "Hybrid"
    elif "onsite" in combined or "on-site" in combined or "in-office" in combined:
        return "On-site"
    return "On-site"

def normalize_employment_type(emp_str: str) -> str:
    """Maps employment type to Full-time / Part-time / Contract / Internship."""
    if not isinstance(emp_str, str):
        return "Full-time"
    e_lower = emp_str.lower()
    if "contract" in e_lower or "temp" in e_lower or "freelance" in e_lower:
        return "Contract"
    elif "part" in e_lower:
        return "Part-time"
    elif "intern" in e_lower:
        return "Internship"
    return "Full-time"

def infer_industry(title: str, skills_extracted: list) -> str:
    """Infers tech domain category for job categorization."""
    t_lower = title.lower()
    
    if any(k in t_lower for k in ["data", "analytics", "bi ", "business intelligence"]):
        return "Data & Analytics"
    elif any(k in t_lower for k in ["machine learning", "ai ", "artificial intelligence", "deep learning", "nlp", "computer vision"]):
        return "AI & Machine Learning"
    elif any(k in t_lower for k in ["cloud", "devops", "sre", "infrastructure", "platform", "kubernetes", "aws", "azure"]):
        return "Cloud & DevOps"
    elif any(k in t_lower for k in ["security", "cyber", "infosec", "soc ", "threat"]):
        return "Cybersecurity"
    elif any(k in t_lower for k in ["frontend", "ui", "ux", "react", "vue", "angular", "web"]):
        return "Frontend Development"
    elif any(k in t_lower for k in ["backend", "server", "api", "node", "django", "flask", "spring"]):
        return "Backend Development"
    elif any(k in t_lower for k in ["mobile", "ios", "android", "flutter", "react native"]):
        return "Mobile Development"
    elif any(k in t_lower for k in ["qa", "test", "quality assurance", "automation"]):
        return "QA & Testing"
    else:
        return "Software Engineering"

def generate_job_id(job_link: str, title: str, company: str) -> str:
    """Generates a stable 12-char deterministic hex hash ID."""
    unique_str = f"{job_link}_{title}_{company}"
    return hashlib.md5(unique_str.encode('utf-8')).hexdigest()[:12]

def _process_record(item):
    row, raw_skills_str, raw_summary_str = item
    link = row['job_link']
    title_raw = str(row['job_title'])
    title_clean = clean_title(title_raw)
    company_clean = clean_text(str(row['company'])) or "Unknown Company"
    location_clean = clean_text(str(row['job_location'])) or "United States"
    
    exp_level = normalize_experience(str(row['job_level']))
    work_type = normalize_work_type(str(row['job_type']), location_clean)
    emp_type = normalize_employment_type(str(row['job_type']))
    
    desc_clean = clean_text(raw_summary_str)
    skills_clean_text = clean_text(raw_skills_str)
    
    full_text_for_skills = f"{title_clean} {desc_clean} {skills_clean_text}"
    extracted_skills = extract_skills(full_text_for_skills)
    
    industry = infer_industry(title_clean, extracted_skills)
    job_id = generate_job_id(link, title_clean, company_clean)
    
    content_clean = f"{title_clean} {desc_clean} {' '.join(extracted_skills)} {skills_clean_text}".strip()
    
    return {
        'id': job_id,
        'title': title_clean,
        'company': company_clean,
        'location': location_clean,
        'work_type': work_type,
        'employment_type': emp_type,
        'experience_level': exp_level,
        'education': 'Bachelor',
        'salary_min': None,
        'salary_max': None,
        'salary_currency': 'USD',
        'description': desc_clean,
        'requirements': desc_clean[:1000] if len(desc_clean) > 1000 else desc_clean,
        'skills_raw': raw_skills_str,
        'skills_extracted': json.dumps(extracted_skills),
        'content_clean': content_clean,
        'industry': industry,
        'posted_date': str(row['first_seen']) if pd.notnull(row.get('first_seen')) else '2024-01-15',
        'url': link
    }

def run_pipeline(target_sample_size: int = 150000):
    print("=========================================================")
    print("CAREERMATCH AI — DATA PREPROCESSING PIPELINE")
    print("=========================================================")
    
    postings_path = os.path.join(raw_dataset_dir, "linkedin_job_postings.csv")
    skills_path = os.path.join(raw_dataset_dir, "job_skills.csv")
    summary_path = os.path.join(raw_dataset_dir, "job_summary.csv")
    
    # 1. Load and filter postings
    print("\n[Step 1/5] Scanning and filtering tech job postings...")
    filtered_postings = []
    seen_links = set()
    
    for chunk in tqdm(pd.read_csv(postings_path, chunksize=100000, low_memory=False), desc="Reading postings"):
        combined_text = chunk['job_title'].fillna('') + " " + chunk['search_position'].fillna('')
        mask = combined_text.apply(lambda x: bool(TECH_REGEX.search(x)))
        tech_chunk = chunk[mask]
        
        for row in tech_chunk.to_dict('records'):
            link = row['job_link']
            if link not in seen_links:
                seen_links.add(link)
                filtered_postings.append({
                    'job_link': link,
                    'job_title': row['job_title'],
                    'company': row['company'] if pd.notnull(row['company']) else 'Unknown Company',
                    'job_location': row['job_location'] if pd.notnull(row['job_location']) else 'United States',
                    'job_level': row['job_level'],
                    'job_type': row['job_type'],
                    'first_seen': row['first_seen']
                })
        
        if len(filtered_postings) >= target_sample_size:
            break
            
    print(f"-> Filtered {len(filtered_postings):,} unique tech postings.")
    
    target_links = set(r['job_link'] for r in filtered_postings)
    
    # 2. Extract job skills
    print("\n[Step 2/5] Loading skills for target tech jobs...")
    skills_dict = {}
    for chunk in tqdm(pd.read_csv(skills_path, chunksize=100000, low_memory=False), desc="Reading skills"):
        matched = chunk[chunk['job_link'].isin(target_links)]
        skills_dict.update(dict(zip(matched['job_link'], matched['job_skills'].fillna(''))))
            
    print(f"-> Matched skills for {len(skills_dict):,} jobs.")
    
    # 3. Extract job summaries (descriptions)
    print("\n[Step 3/5] Loading summaries for target tech jobs...")
    summary_dict = {}
    for chunk in tqdm(pd.read_csv(summary_path, chunksize=100000, low_memory=False), desc="Reading summaries"):
        matched = chunk[chunk['job_link'].isin(target_links)]
        summary_dict.update(dict(zip(matched['job_link'], matched['job_summary'].fillna(''))))
            
    print(f"-> Matched summaries for {len(summary_dict):,} jobs.")
    
    # 4. Process and enrich records with multi-core ProcessPoolExecutor
    print("\n[Step 4/5] Normalizing, extracting canonical skills, and cleaning text in parallel...")
    items = [(row, skills_dict.get(row['job_link'], ''), summary_dict.get(row['job_link'], '')) for row in filtered_postings]
    
    workers = min(os.cpu_count() or 4, 8)
    processed_records = []
    with ProcessPoolExecutor(max_workers=workers) as executor:
        for result in tqdm(executor.map(_process_record, items, chunksize=1000), total=len(items), desc="Enriching records"):
            processed_records.append(result)
        
    df_cleaned = pd.DataFrame(processed_records)
    
    # 5. Remove duplicates and save
    print("\n[Step 5/5] Saving cleaned dataset to disk...")
    initial_len = len(df_cleaned)
    df_cleaned.drop_duplicates(subset=['id'], inplace=True)
    df_cleaned.drop_duplicates(subset=['title', 'company', 'location', 'description'], inplace=True)
    final_len = len(df_cleaned)
    print(f"Removed {initial_len - final_len} duplicates. Final cleaned rows: {final_len:,}")
    
    df_cleaned.to_csv(output_csv_path, index=False, encoding='utf-8')
    print(f"Successfully saved to: {output_csv_path}")
    
    print("\n=== PREPROCESSING SUMMARY STATS ===")
    print(f"Total Processed Jobs: {len(df_cleaned):,}")
    print("\nTop 10 Job Titles:")
    print(df_cleaned['title'].value_counts().head(10))
    print("\nIndustries:")
    print(df_cleaned['industry'].value_counts())
    print("\nExperience Levels:")
    print(df_cleaned['experience_level'].value_counts())
    print("\nWork Types:")
    print(df_cleaned['work_type'].value_counts())
    print("=========================================================\n")

if __name__ == "__main__":
    sample_size = 150000
    if len(sys.argv) > 1:
        try:
            sample_size = int(sys.argv[1])
        except ValueError:
            pass
    run_pipeline(target_sample_size=sample_size)
