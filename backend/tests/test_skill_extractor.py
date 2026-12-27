import pytest
from app.core.skill_extractor import extract_skills, SKILLS_VOCABULARY

def test_single_word_skill_extraction():
    text = "We are seeking a Python and Java software engineer with SQL database experience."
    skills = extract_skills(text)
    assert "Python" in skills
    assert "Java" in skills
    assert "SQL" in skills

def test_multi_word_skill_extraction():
    text = "Must have experience in Spring Boot, Ruby on Rails, and Deep Learning models."
    skills = extract_skills(text)
    assert "Spring Boot" in skills
    assert "Ruby on Rails" in skills
    assert "Deep Learning" in skills

def test_symbol_skill_extraction():
    text = "Proficiency with C++, C#, .NET, Node.js, and React.js is required."
    skills = extract_skills(text)
    assert "C++" in skills
    assert "C#" in skills
    assert ".NET" in skills
    assert "Node.js" in skills
    assert "React" in skills

def test_negative_matching_boundaries():
    text = "He goes to the market and has good communication skills."
    skills = extract_skills(text)
    # "Go" and "C" should not match as false positives in standard words
    assert "Go" not in skills
    assert "C" not in skills

def test_raw_skill_list_extraction():
    raw_list = ["['python', 'postgresql', 'docker', 'aws']"]
    skills = extract_skills("", raw_skills=raw_list)
    assert "Python" in skills
    assert "PostgreSQL" in skills
    assert "Docker" in skills
    assert "AWS" in skills
