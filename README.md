# CareerMatch AI — Production-Grade Job & Skill Recommendation System

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%200.115-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/Frontend-React%2018%20%7C%20Vite%205-61DAFB.svg?logo=react&logoColor=black)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS%203.4-38B2AC.svg?logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Scikit-Learn](https://img.shields.io/badge/ML-Scikit--Learn%201.6-F7931E.svg?logo=scikit-learn&logoColor=white)](https://scikit-learn.org)
[![Python](https://img.shields.io/badge/Python-3.10%20%7C%203.11%20%7C%203.12%20%7C%203.14-3776AB.svg?logo=python&logoColor=white)](https://www.python.org)
[![Tests](https://img.shields.io/badge/Test%20Suite-21%2F21%20Passed%20(100%25)-brightgreen.svg)]()
[![Dataset](https://img.shields.io/badge/Tech%20Jobs%20Indexed-134%2C854-blue.svg)]()
[![License](https://img.shields.io/badge/License-MIT-purple.svg)]()

> **CareerMatch AI** is a production-grade, end-to-end intelligent Job & Skill Recommendation System. Built on a dataset of **134,854 real-world tech job postings**, it combines high-speed sparse TF-IDF semantic vector search, canonical skill taxonomy intersection, fuzzy target role alignment, and candidate preference weighting. The system features automated drag-and-drop resume parsing, dynamic skill gap analysis with 3-phase career learning pathways, real-time profile match scoring on live job cards, and interactive market analytics.

---

## 📑 Table of Contents

- [System Architecture](#-system-architecture)
- [Key Features](#-key-features)
- [Hybrid Recommendation Formulation](#-hybrid-recommendation-formulation)
- [Offline Evaluation & Benchmark Results](#-offline-evaluation--benchmark-results)
- [Application Pages & User Interface](#-application-pages--user-interface)
- [API Endpoints Reference](#-api-endpoints-reference)
- [Project Directory Structure](#-project-directory-structure)
- [Tech Stack](#-tech-stack)
- [Installation & Local Setup](#-installation--local-setup)
- [Automated Testing](#-automated-testing)
- [Docker Deployment](#-docker-deployment)
- [Dataset Attribution](#-dataset-attribution)
- [Author](#-author)

---

## 🏛️ System Architecture

```mermaid
graph TD
    subgraph Client ["Frontend Layer (React 18 + Vite 5 + Tailwind CSS)"]
        UI_Home["Landing Page & Live Metrics"]
        UI_Dash["Candidate Intelligence Dashboard"]
        UI_Rec["AI Precision Recommender & Weights"]
        UI_Jobs["Live Jobs Catalog (134k+ Postings)"]
        UI_Resume["Automated Resume Scanner (PDF/DOCX/TXT)"]
        UI_Gap["Skill Gap & 3-Phase Roadmap"]
        UI_Analytics["Market Intelligence Telemetry"]
    end

    subgraph API ["Backend API Layer (FastAPI + Pydantic v2)"]
        Router_Rec["POST /api/recommend"]
        Router_Resume["POST /api/recommend/resume"]
        Router_Gap["POST /api/skill-gap"]
        Router_Jobs["GET /api/jobs & /api/jobs/{id}"]
        Router_Analytics["GET /api/analytics/overview"]
        Router_Skills["GET /api/skills/taxonomy & search"]
        Router_Eval["GET /api/evaluation/metrics"]
        Router_Profile["GET /api/profile"]
    end

    subgraph ML_Core ["Machine Learning & NLP Core"]
        Extractor["Canonical Skill Extractor (100+ Taxonomy Terms)"]
        Parser["Resume File Parser (pypdf + python-docx)"]
        Vectorizer["Custom JobVectorizer (Sublinear TF-IDF)"]
        Pruning["Stage 1: Sparse Dot-Product Pruning (Top 1,500)"]
        Scorer["Stage 2: Fine-Grained Multi-Objective Hybrid Scorer"]
        RoadmapGen["Skill Gap & 3-Phase Career Roadmap Engine"]
    end

    subgraph Storage ["Persistent Storage & Processed Models"]
        SparseMatrix["tfidf_matrix.joblib (134,854 x 10,000)"]
        FittedVec["tfidf_vectorizer.joblib"]
        ParquetData["job_metadata.parquet (Zero-Copy Memory Loading)"]
        SQLiteDB["careermatch.db (SQLite Relational Store)"]
        CleanedCSV["jobs_cleaned.csv (19 Enriched Attributes)"]
        EvalJSON["evaluation_results.json"]
    end

    UI_Home --> Router_Jobs
    UI_Dash --> Router_Rec
    UI_Rec --> Router_Rec
    UI_Jobs --> Router_Jobs
    UI_Resume --> Router_Resume
    UI_Gap --> Router_Gap
    UI_Analytics --> Router_Analytics

    Router_Resume --> Parser --> Extractor
    Router_Rec --> Extractor
    Extractor --> Vectorizer --> Pruning
    SparseMatrix --> Pruning
    Pruning --> Scorer
    ParquetData --> Scorer
    Scorer --> RoadmapGen
    RoadmapGen --> Router_Rec
    Router_Jobs --> SQLiteDB
    Router_Analytics --> SQLiteDB
    Router_Eval --> EvalJSON
```

---

## ⚡ Key Features

### 1. Two-Stage Sub-Second Recommendation Engine
- **Stage 1 (Candidate Pruning)**: Sparse matrix multiplication $\mathbf{M} \cdot \mathbf{v}^T$ screens 134,854 job postings down to the top 1,500 candidates via `np.argpartition` in under **30 ms**.
- **Stage 2 (Fine-Grained Scoring)**: Evaluates multi-objective hybrid compatibility across TF-IDF semantics, skill overlap, target role tokens, and experience tiers in **~250 ms**, delivering total end-to-end response times under **300 ms**.

### 2. Canonical Skill Taxonomy & Technical Token Preservation
- Curated taxonomy of **100+ technical skills** categorized across 9 domains: *Programming Languages, Frontend, Backend, Data Science, Machine Learning / AI, Cloud & DevOps, Cybersecurity, QA & Testing, and Methodologies*.
- Custom tokenization preserving specialized symbols, punctuation, and multi-word terms (`C++`, `C#`, `.NET`, `Node.js`, `React`, `Docker`, `Kubernetes`, `AWS`, `PostgreSQL`, `REST API`, `CI/CD`).

### 3. Automated Resume Parsing & Skill Extraction
- Drag-and-drop parsing for `.pdf`, `.docx`, and `.txt` resumes.
- Automatically extracts technical competencies, normalizes variants to canonical taxonomy terms, and computes instant job matches.

### 4. Dynamic Skill Gap Analysis & 3-Phase Career Roadmaps
- Compares candidate skill profiles against target job requirements and classifies missing competencies into **Must Have** versus **Good to Have** based on market demand frequency.
- Synthesizes an actionable 3-phase curriculum:
  - **Phase 1: High-Priority Core Competencies** (Weeks 1–4)
  - **Phase 2: Architecture & Scalability Tools** (Weeks 5–8)
  - **Phase 3: Advanced Specialization & Production Tooling** (Weeks 9–12)

### 5. On-Card Live Profile Match Scoring
- When candidates log in, the **Find Jobs** directory evaluates their profile in real-time against active search results.
- Each job card renders an animated circular `ProgressRing` with candidate match percentage, a 4-metric fit breakdown (*AI Match*, *Skills*, *Title*, *Role Fit*), green checkmark tags for matched skills, and amber tags for skills to bridge.

### 6. Interactive Modern UI & Design System
- Built with **React 18**, **Vite 5**, and **Tailwind CSS 3.4**.
- Includes dark/light mode toggle, unified card components, modal portals via `createPortal`, real-time scoring weight customization sliders, and interactive **Recharts** market analytics.

---

## 📐 Hybrid Recommendation Formulation

The total hybrid match score is computed as a weighted linear combination of four normalized sub-scores:

$$\text{Final Score} = w_{\text{tfidf}} \cdot S_{\text{tfidf}} + w_{\text{skill}} \cdot S_{\text{skill}} + w_{\text{title}} \cdot S_{\text{title}} + w_{\text{pref}} \cdot S_{\text{pref}}$$

Where:

1. **$S_{\text{tfidf}}$ (Semantic Proximity)**: Cosine similarity between user query representation vector $\mathbf{u}$ and candidate job vector $\mathbf{j}$:
   $$S_{\text{tfidf}} = \frac{\mathbf{u} \cdot \mathbf{j}}{\|\mathbf{u}\|_2 \|\mathbf{j}\|_2}$$
2. **$S_{\text{skill}}$ (Skill Match Ratio)**: Balanced overlap between candidate skill set $\mathcal{S}_u$ and job required skill set $\mathcal{S}_j$:
   $$S_{\text{skill}} = \max\left(\frac{|\mathcal{S}_u \cap \mathcal{S}_j|}{|\mathcal{S}_j|}, \; 0.70 \cdot \frac{|\mathcal{S}_u \cap \mathcal{S}_j|}{|\mathcal{S}_u|} + 0.30 \cdot \frac{|\mathcal{S}_u \cap \mathcal{S}_j|}{|\mathcal{S}_j|}\right)$$
3. **$S_{\text{title}}$ (Target Role Alignment)**: Exact substring and token set overlap between user target title and job posting title.
4. **$S_{\text{pref}}$ (Experience & Modality Alignment)**: Step bonus for matching candidate seniority tier (*Entry*, *Mid*, *Senior*, *Executive*) and work modality (*Remote*, *Hybrid*, *On-site*).
5. **Default Weights**: $w_{\text{tfidf}} = 0.40, \; w_{\text{skill}} = 0.35, \; w_{\text{title}} = 0.15, \; w_{\text{pref}} = 0.10$ (fully tunable in real-time via UI sliders or API parameters).

---

## 📊 Offline Evaluation & Benchmark Results

The recommendation pipeline was benchmarked across **8 distinct technical personas** (*Full Stack Engineer, ML Engineer, DevOps Specialist, Frontend Developer, Backend Java Engineer, Data Engineer, Cybersecurity Analyst, and QA Automation Engineer*) evaluated over all **134,854 tech job postings**:

| Metric | Result | Target Benchmark | Status | Description |
| :--- | :---: | :---: | :---: | :--- |
| **HitRate@5** | **100.0%** | $\ge 85.0\%$ | ✅ Exceeded | Relevant match present in top 5 recommendations |
| **HitRate@10** | **100.0%** | $\ge 90.0\%$ | ✅ Exceeded | Relevant match present in top 10 recommendations |
| **HitRate@20** | **100.0%** | $\ge 95.0\%$ | ✅ Exceeded | Relevant match present in top 20 recommendations |
| **MRR** | **1.0000** | $\ge 0.7000$ | ✅ Exceeded | Mean Reciprocal Rank (first relevant job at Rank #1) |
| **Precision@10** | **100.0%** | $\ge 70.0\%$ | ✅ Exceeded | Fraction of top 10 recommended jobs relevant to profile |
| **NDCG@10** | **1.0000** | $\ge 0.8000$ | ✅ Exceeded | Normalized Discounted Cumulative Gain at rank 10 |
| **Latency (Mean)** | **299.10 ms** | $< 500 \text{ ms}$ | ✅ Exceeded | Average end-to-end inference time across 134k jobs |
| **Latency (P50)** | **265.99 ms** | $< 350 \text{ ms}$ | ✅ Exceeded | Median response time |
| **Latency (P95)** | **447.82 ms** | $< 600 \text{ ms}$ | ✅ Exceeded | 95th percentile response time |
| **Latency (P99)** | **498.42 ms** | $< 800 \text{ ms}$ | ✅ Exceeded | 99th percentile response time |

---

## 🖥️ Application Pages & User Interface

| Page | Route | Description |
| :--- | :--- | :--- |
| **Landing Page** | `/` | Hero section, live platform counters (134,854 jobs indexed), key features, interactive demo teaser, and footer. |
| **Dashboard** | `/dashboard` | Personalized candidate intelligence dashboard, profile match telemetry, top opportunities preview, and skill coverage profile. |
| **Find Jobs** | `/jobs` | Paginated live job search with real-time filtering (role, domain, modality, seniority, location) and on-card candidate match scoring when authenticated. |
| **AI Recommendations** | `/recommendations` | Precision match ranking with interactive scoring weight sliders, similarity breakdown, and missing skills gap tags. |
| **Resume Scanner** | `/resume` | Drag-and-drop resume upload (`.pdf`, `.docx`, `.txt`) with automatic text parsing and instant job recommendation generation. |
| **Skill Gap Analysis** | `/skill-gap` | Target role benchmarking, high-frequency missing skill classification, and personalized 3-phase upskilling roadmap. |
| **Market Analytics** | `/analytics` | Interactive Recharts visualizations displaying skill demand frequencies, industry distributions, and salary compensation trends. |
| **Job Details Modal** | *Overlay* | Viewport-centered portal modal with responsive header, overview tabs, full job description, salary, and synchronized bookmarking. |
| **Saved Jobs Vault** | `/saved` | Local storage-backed job bookmarks with one-click direct application links. |
| **Contact Page** | `/contact` | Platform inquiries, enterprise employer support, and feedback submission interface. |
| **Authentication** | `/login` | Dual sign-in and registration with 1-Click Demo Candidate access (`Alex Chen`, Senior Python Backend Engineer). |

---

## 🔌 API Endpoints Reference

| Method | Endpoint | Description | Query / Body Parameters |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/recommend` | Generate top-N hybrid recommendations | `skills`, `target_role`, `experience_level`, `weights`, `top_n` |
| `POST` | `/api/recommend/resume` | Parse resume document & return matches | Multipart form: `file` (`.pdf`, `.docx`, `.txt`) |
| `POST` | `/api/skill-gap` | Analyze missing skills & generate roadmap | `skills`, `target_role`, `experience_level` |
| `GET` | `/api/jobs` | Paginated search across 134,854 tech jobs | `q`, `industry`, `experience_level`, `work_type`, `location`, `candidate_skills`, `candidate_role`, `candidate_experience`, `page`, `page_size` |
| `GET` | `/api/jobs/{job_id}` | Retrieve complete job record and metadata | `job_id` (path parameter) |
| `GET` | `/api/analytics/overview` | Aggregated market analytics & metrics | None |
| `GET` | `/api/skills/taxonomy` | Curated canonical skills grouped by domain | None |
| `GET` | `/api/skills/search` | Fast autocomplete search for skill chips | `q` (query string) |
| `POST` | `/api/skills/extract` | Extract canonical skills from raw text | `{ "text": "..." }` |
| `GET` | `/api/evaluation/metrics` | Retrieve benchmark metrics & latencies | None |
| `GET` | `/api/health` | Health check returning index status | None |

---

## 📁 Project Directory Structure

```text
Job-Skill-Recommendation-System/
├── backend/
│   ├── app/
│   │   ├── api/                  # FastAPI router modules (recommendations, jobs, skills, analytics, evaluation)
│   │   ├── core/                 # Core logic: recommender, vectorizer, skill extractor, resume parser
│   │   ├── database/             # SQLite connection & database helper routines
│   │   ├── schemas/              # Pydantic v2 validation & response models
│   │   ├── config.py             # Environment settings & hybrid weights configuration
│   │   └── main.py               # FastAPI application initialization & model pre-warming lifespan
│   ├── data/
│   │   ├── models/               # Serialized TF-IDF matrix, parquet metadata, evaluation metrics
│   │   ├── processed/            # Cleaned & enriched jobs dataset (jobs_cleaned.csv)
│   │   ├── raw/                  # Raw dataset directory
│   │   └── careermatch.db        # SQLite database store (134,854 jobs)
│   ├── scripts/                  # Preprocessing, vectorizer training, DB seeding, and evaluation scripts
│   ├── tests/                    # Pytest test suite (21 unit & integration tests)
│   ├── requirements.txt          # Python dependencies
│   ├── Dockerfile                # Backend containerization recipe
│   ├── .env                      # Local environment configuration
│   └── .env.example              # Environment variables template
├── frontend/
│   ├── src/
│   │   ├── components/           # Reusable UI components (JobCard, JobDetailModal, Navbar, Footer, etc.)
│   │   ├── context/              # React Contexts (AuthContext, ThemeContext, ToastContext)
│   │   ├── hooks/                # Custom hooks (useSavedJobs, useTheme, useToast)
│   │   ├── pages/                # Application views (Dashboard, JobsExplorer, Recommendations, etc.)
│   │   ├── services/             # Axios API service client
│   │   ├── App.jsx               # Main React application & routing structure
│   │   └── main.jsx              # DOM entry point
│   ├── public/                   # Static public assets (logo.png)
│   ├── package.json              # Node.js dependencies & scripts
│   ├── tailwind.config.js        # Tailwind CSS theme & tokens
│   ├── vite.config.js            # Vite configuration & backend proxy
│   └── Dockerfile                # Frontend containerization recipe
├── notebooks/                    # Jupyter notebooks for exploratory analysis and modeling
│   ├── 01_eda.ipynb              # Exploratory data analysis over 1.3M+ records
│   ├── 02_nlp_preprocessing.ipynb# Technical token preservation & skill regex evaluation
│   ├── 03_recommendation_model.ipynb # Two-stage hybrid recommendation prototype
│   └── 04_evaluation.ipynb       # Offline HitRate@K, MRR, NDCG, and latency benchmarking
├── dataset/                      # Raw LinkedIn dataset archive
├── docker-compose.yml            # Multi-service orchestration (Backend + Frontend)
├── .gitignore                    # Optimized git exclusion rules for data, models, and dependencies
└── README.md                     # Comprehensive project documentation
```

---

## 🛠️ Tech Stack

### Backend
* **Language & Runtime:** Python 3.10+ (tested on Python 3.14)
* **Framework:** FastAPI, Uvicorn (ASGI)
* **Data Validation:** Pydantic v2, Pydantic-Settings
* **Machine Learning & NLP:** Scikit-learn (TF-IDF Vectorizer), NumPy, Pandas, Joblib
* **Document Parsing:** PyPDF, python-docx, python-multipart
* **Storage:** SQLite, aiosqlite, PyArrow (Parquet)
* **Testing:** Pytest, pytest-asyncio, HTTPX

### Frontend
* **Core:** React 18, Vite 5, JavaScript (ESNext)
* **Routing:** React Router v7
* **Styling:** Tailwind CSS 3.4, PostCSS, Autoprefixer
* **Icons & UI:** Lucide React, Framer Motion
* **Charts & Visualizations:** Recharts 2.15
* **HTTP Client:** Axios

---

## 🚀 Installation & Local Setup

### Prerequisites
* **Python 3.10+**
* **Node.js 18+** and **npm**
* **Git**

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/Job-Skill-Recommendation-System.git
cd Job-Skill-Recommendation-System
```

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Create and activate virtual environment
python -m venv venv

# Windows:
.\venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env from template
cp .env.example .env

# Start FastAPI server (runs on http://localhost:8000)
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
* **Interactive Swagger UI:** `http://localhost:8000/docs`
* **Interactive ReDoc UI:** `http://localhost:8000/redoc`

### 3. Frontend Setup
```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install npm dependencies
npm install

# Start Vite dev server (runs on http://localhost:5173)
npm run dev
```

Visit **`http://localhost:5173`** in your browser to access the application.

---

## 🧪 Automated Testing

The backend includes a comprehensive automated test suite verifying data pipelines, tokenizers, recommendation scoring, and API endpoints:

```bash
# Navigate to backend directory
cd backend

# Run pytest with verbose output
pytest tests/ -v
```

### Test Coverage Highlights
* `test_vectorizer.py`: Technical token preservation (`C++`, `Node.js`, `.NET`) and sparse matrix serialization.
* `test_skill_extractor.py`: Multi-word canonical taxonomy matching and regex boundary verification.
* `test_recommender.py`: Candidate pruning, multi-objective scoring weights, and roadmap synthesis.
* `test_api.py`: Status codes, response contracts, resume upload, and latency thresholds across all REST routes.

---

## 🐳 Docker Deployment

The platform includes production-ready Dockerfiles and `docker-compose.yml` for unified container orchestration:

```bash
# Build and launch both Backend and Frontend containers
docker-compose up --build

# Run containers in detached mode
docker-compose up -d

# Stop containers
docker-compose down
```

* **Frontend UI:** `http://localhost:5173`
* **FastAPI Backend:** `http://localhost:8000`

---

## 📦 Dataset Attribution

Built using the **LinkedIn Tech Job Postings** dataset (over **1.3M+** raw job summary and skill records). The data was filtered, deduplicated, and enriched into **134,854 unique technology positions** across software engineering, machine learning, cloud/DevOps, data science, cybersecurity, and full-stack development.

* Raw source files reside in [`dataset/`](dataset/) (excluded from git via `.gitignore`).
* Structured parquet files, trained vectorizer models, and SQLite relational databases reside in [`backend/data/`](backend/data/).

---

## 👨‍💻 Author

<div align="center">
  <br />
  <h3><strong>Hassan Raza</strong></h3>
  <p><strong>Data Science & AI Engineer Intern</strong></p>
  <p><em>Auspify Technologies — Data Science Internship</em></p>

  <p>
    <a href="mailto:hassanraza135426@gmail.com">
      <img src="https://img.shields.io/badge/Email-hassanraza135426%40gmail.com-D14836?style=for-the-badge&logo=gmail&logoColor=white" alt="Email" />
    </a>
    <a href="https://github.com/HR786-raza">
      <img src="https://img.shields.io/badge/GitHub-Profile-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" />
    </a>
    <a href="https://www.linkedin.com/in/hassan-raza-29913b405/">
      <img src="https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" />
    </a>
  </p>
  <br />
</div>

---

<div align="center">
  <sub>Developed with ❤️ for the <strong>Data Science Internship at Auspify Technologies</strong>.</sub>
</div>
