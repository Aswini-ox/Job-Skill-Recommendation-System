from sqlalchemy import Column, String, Integer, Float, Text, ForeignKey, Table, Index
from sqlalchemy.orm import relationship
from .database import Base

class Job(Base):
    __tablename__ = "jobs"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, index=True, nullable=False)
    company = Column(String, index=True, default="Confidential")
    location = Column(String, default="United States")
    work_type = Column(String, index=True, default="Not Specified")
    employment_type = Column(String, index=True, default="Full-time")
    experience_level = Column(String, index=True, default="Mid")
    education = Column(String, nullable=True)
    salary_min = Column(Float, nullable=True)
    salary_max = Column(Float, nullable=True)
    salary_currency = Column(String, default="USD")
    description = Column(Text, default="")
    requirements = Column(Text, default="")
    skills_extracted = Column(Text, default="[]")  # JSON string
    industry = Column(String, index=True, default="Software Engineering")
    posted_date = Column(String, nullable=True)
    url = Column(String, default="")

    skills = relationship("Skill", secondary="job_skills", back_populates="jobs")

    __table_args__ = (
        Index("ix_job_title_industry", "title", "industry"),
        Index("ix_job_exp_work", "experience_level", "work_type"),
    )

class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, unique=True, index=True, nullable=False)
    category = Column(String, index=True, default="General")
    demand_count = Column(Integer, default=0)

    jobs = relationship("Job", secondary="job_skills", back_populates="skills")

class JobSkill(Base):
    __tablename__ = "job_skills"

    job_id = Column(String, ForeignKey("jobs.id"), primary_key=True)
    skill_id = Column(Integer, ForeignKey("skills.id"), primary_key=True)
