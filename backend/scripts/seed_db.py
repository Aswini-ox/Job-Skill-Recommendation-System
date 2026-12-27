import os
import sys
import json
import pandas as pd
from collections import Counter

# Ensure backend in sys.path
backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from app.database.database import init_db, SessionLocal
from app.database.models import Job, Skill, JobSkill
from app.core.skill_extractor import get_skill_category

def seed_database(limit: int = 10000):
    """
    Seeds the SQLite database from backend/data/processed/jobs_cleaned.csv.
    Seeds up to limit rows (default 10k for fast local SQLite performance).
    """
    print("=========================================================")
    print("CAREERMATCH AI — DATABASE SEEDER")
    print("=========================================================")
    init_db()

    csv_path = os.path.join(backend_dir, "data", "processed", "jobs_cleaned.csv")
    if not os.path.exists(csv_path):
        print(f"Error: {csv_path} not found. Run preprocess.py first.")
        return

    print(f"Reading {csv_path} (loading top {limit:,} records)...")
    df = pd.read_csv(csv_path, nrows=limit)
    print(f"Loaded {len(df):,} job records.")

    db = SessionLocal()
    try:
        # 1. Collect skills and frequencies
        print("Extracting canonical skills and computing market demand...")
        skill_counter = Counter()
        skill_to_jobs = {}

        for _, row in df.iterrows():
            job_id = str(row["id"])
            raw_s = row.get("skills_extracted", "[]")
            try:
                s_list = json.loads(raw_s) if isinstance(raw_s, str) else []
            except Exception:
                s_list = []
            skill_counter.update(s_list)
            for s in s_list:
                if s not in skill_to_jobs:
                    skill_to_jobs[s] = []
                skill_to_jobs[s].append(job_id)

        # 2. Insert Skills
        print(f"Inserting {len(skill_counter)} unique skills into SQLite...")
        skill_records = {}
        for skill_name, count in skill_counter.items():
            cat = get_skill_category(skill_name)
            s_obj = Skill(name=skill_name, category=cat, demand_count=count)
            db.add(s_obj)
        db.commit()

        # Re-fetch skills to get IDs
        all_skills = db.query(Skill).all()
        skill_name_to_id = {s.name: s.id for s in all_skills}

        # 3. Insert Jobs & JobSkills in Batches
        print(f"Inserting {len(df):,} jobs and relational associations...")
        job_objs = []
        job_skill_objs = []

        for _, row in df.iterrows():
            job_id = str(row["id"])
            raw_s = row.get("skills_extracted", "[]")
            try:
                s_list = json.loads(raw_s) if isinstance(raw_s, str) else []
            except Exception:
                s_list = []

            job_obj = Job(
                id=job_id,
                title=str(row.get("title", ""))[:255],
                company=str(row.get("company", "Confidential"))[:255],
                location=str(row.get("location", "United States"))[:255],
                work_type=str(row.get("work_type", "Not Specified"))[:50],
                employment_type=str(row.get("employment_type", "Full-time"))[:50],
                experience_level=str(row.get("experience_level", "Mid"))[:50],
                education=str(row.get("education", ""))[:255] if pd.notna(row.get("education")) else None,
                salary_min=float(row["salary_min"]) if pd.notna(row.get("salary_min")) else None,
                salary_max=float(row["salary_max"]) if pd.notna(row.get("salary_max")) else None,
                salary_currency=str(row.get("salary_currency", "USD")),
                description=str(row.get("description", ""))[:2000],
                requirements=str(row.get("requirements", ""))[:1000] if pd.notna(row.get("requirements")) else "",
                skills_extracted=json.dumps(s_list),
                industry=str(row.get("industry", "Software Engineering"))[:100],
                posted_date=str(row.get("posted_date", "")) if pd.notna(row.get("posted_date")) else None,
                url=str(row.get("url", ""))[:500]
            )
            job_objs.append(job_obj)

            for s in s_list:
                if s in skill_name_to_id:
                    job_skill_objs.append(JobSkill(job_id=job_id, skill_id=skill_name_to_id[s]))

        db.bulk_save_objects(job_objs)
        db.bulk_save_objects(job_skill_objs)
        db.commit()

        print("=========================================================")
        print(f"DATABASE SEEDING COMPLETED SUCCESSFULLY!")
        print(f"Jobs inserted:         {len(job_objs):,}")
        print(f"Skills inserted:       {len(all_skills):,}")
        print(f"JobSkills associations:{len(job_skill_objs):,}")
        print("=========================================================")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
