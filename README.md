# 🚀 CareerMatch AI – Job & Skill Recommendation Platform

<p align="center">
  **An intelligent job recommendation platform powered by Python, NumPy, machine learning, and React.**
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.10%2B-blue?logo=python" />
  <img src="https://img.shields.io/badge/NumPy-Vector%20Computing-013243?logo=numpy" />
  <img src="https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi" />
  <img src="https://img.shields.io/badge/React-Frontend-61DAFB?logo=react" />
  <img src="https://img.shields.io/badge/Machine%20Learning-Scikit--Learn-orange?logo=scikitlearn" />
  <img src="https://img.shields.io/badge/Project-Day%2029-success" />
</p>

---

## 📌 Project Overview

CareerMatch AI is an intelligent Job and Skill Recommendation Platform designed to connect job seekers with relevant career opportunities based on their skills, experience, and preferences.

The platform uses numerical computing, vector-based similarity calculations, sparse matrix operations, and machine learning techniques to identify suitable job opportunities from a large collection of technology job postings.

This project is developed as part of **Day 29 – NumPy Vector Calculations: Job Board Platform**, focusing on linear algebra transformations, dot products, multidimensional arrays, and efficient large-scale data processing.

## 🎯 Project Objectives

- Apply NumPy vectorization to real-world job recommendation problems.
- Perform linear algebra and matrix transformations.
- Implement dot-product-based similarity calculations.
- Work with multidimensional numerical arrays.
- Process large-scale job posting records efficiently.
- Generate personalized job recommendations.
- Measure execution time and computational performance.

## ✨ Key Features

### 1. AI-Powered Job Recommendations
- Recommends relevant jobs based on candidate skills.
- Uses TF-IDF vectorization and similarity scoring.
- Ranks job opportunities according to profile compatibility.

### 2. NumPy Vector Calculations
- Matrix multiplication and dot products.
- Multidimensional array operations.
- Sparse matrix-based calculations.
- Vectorized numerical processing.
- Efficient candidate ranking using `np.argpartition`.

### 3. Resume Parsing
- Supports PDF, DOCX, and TXT resume formats.
- Extracts candidate skills and technical competencies.
- Matches extracted skills with job requirements.

### 4. Skill Gap Analysis
- Identifies missing technical skills.
- Compares candidate profiles with target job requirements.
- Provides structured career learning recommendations.

### 5. Interactive Job Board
- Search and explore job opportunities.
- Filter jobs by role, skills, location, and experience.
- Save interesting job listings.
- View personalized job recommendations.

### 6. Market Analytics
- Analyze job-market trends.
- Explore technical skill demand.
- Visualize job distribution and industry information.

## 🧮 NumPy Concepts Applied

| Concept | Application |
|---|---|
| NumPy Arrays | Represent job and candidate features |
| Vectorization | Perform calculations efficiently |
| Dot Product | Calculate vector similarity |
| Matrix Multiplication | Compare candidate and job vectors |
| Multidimensional Arrays | Store numerical feature representations |
| Sparse Matrices | Efficiently process TF-IDF vectors |
| `np.argpartition()` | Retrieve top-ranked job candidates |
| Array Operations | Transform and manipulate numerical data |

## 📐 Recommendation Mathematics

The system uses vector similarity to compare candidate profiles with job descriptions.

**Dot product:**

\[
A \cdot B = \sum_{i=1}^{n} A_i B_i
\]

**Cosine similarity:**

\[
\text{Similarity}(A,B)=
\frac{A\cdot B}{\|A\|\|B\|}
\]

**Hybrid recommendation score:**

\[
S = w_1S_{\text{TF-IDF}}+
w_2S_{\text{Skills}}+
w_3S_{\text{Title}}+
w_4S_{\text{Preferences}}
\]

This approach combines semantic similarity, technical skill matching, role alignment, and candidate preferences.

## 📊 Dataset and Scalability

The underlying project describes a LinkedIn technology job postings dataset containing more than 1.3 million raw records, processed into 134,854 technology job postings.

The Day 29 assignment introduces an additional scalability target of **85,000 records** for NumPy vector calculations.

| Metric | Target / Information |
|---|---|
| Original processed job postings | 134,854 |
| Day 29 benchmark target | 85,000 records |
| Numerical operations | Vectorization and dot products |
| Execution time | To be measured |
| Peak memory usage | To be measured |

Benchmark timings should be recorded after running the implemented NumPy workload on the target dataset.

## 🏗️ System Architecture

```text
CareerMatch AI
│
├── Frontend
│   ├── React
│   ├── Vite
│   └── Tailwind CSS
│
├── Backend
│   ├── FastAPI
│   ├── Python
│   └── Pydantic
│
├── Recommendation Engine
│   ├── NumPy
│   ├── TF-IDF
│   ├── Dot Product
│   ├── Matrix Operations
│   └── Similarity Scoring
│
├── Data Processing
│   ├── Pandas
│   ├── Feature Engineering
│   └── Skill Extraction
│
└── Testing & Evaluation
    ├── Pytest
    └── Performance Benchmarking
```

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| NumPy | Vector calculations and linear algebra |
| Pandas | Data processing |
| Scikit-learn | Machine learning and TF-IDF |
| FastAPI | Backend API |
| React | User interface |
| Vite | Frontend development |
| Tailwind CSS | Styling |
| SQLite | Database |
| Jupyter Notebook | Data exploration and experimentation |
| Pytest | Automated testing |
| Docker | Containerization |

## 📂 Project Structure

```text
Job-Skill-Recommendation-System/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── schemas/
│   │   ├── config.py
│   │   └── main.py
│   │
│   ├── data/
│   ├── scripts/
│   ├── tests/
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── services/
│   │
│   ├── package.json
│   └── vite.config.js
│
├── notebooks/
│   ├── 01_eda.ipynb
│   ├── 02_nlp_preprocessing.ipynb
│   ├── 03_recommendation_model.ipynb
│   └── 04_evaluation.ipynb
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## 🚀 Installation and Execution

### Prerequisites

- Python 3.10 or later
- Node.js 18 or later
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Aswini-ox/Job-Skill-Recommendation-System.git
cd Job-Skill-Recommendation-System
```

### 2. Start the backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend API: `http://localhost:8000`

API documentation: `http://localhost:8000/docs`

### 3. Start the frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

## 🧪 Testing

Run the backend test suite:

```powershell
cd backend
pytest tests/ -v
```

Recommended additional tests for the Day 29 assignment:

- Empty and one-dimensional arrays.
- Matrix dimension mismatch.
- Zero-vector similarity calculations.
- Invalid and missing input values.
- Large-array processing.
- Numerical correctness of dot products.
- Execution-time and memory measurements.

## ⚡ Performance Improvements

- Use NumPy vectorized operations instead of unnecessary Python loops.
- Use sparse matrices for high-dimensional text representations.
- Avoid repeated matrix transformations.
- Use efficient top-k ranking with `np.argpartition()`.
- Measure runtime and memory consumption for large workloads.

## ⚖️ Design Trade-offs

| Approach | Advantage | Trade-off |
|---|---|---|
| Dense arrays | Simple numerical operations | Higher memory consumption |
| Sparse matrices | Efficient for text data | More complex operations |
| Vectorization | Faster numerical processing | Requires compatible array shapes |
| TF-IDF | Interpretable text matching | Limited semantic understanding |
| Hybrid scoring | Combines multiple matching signals | Requires weight tuning |

## 🔮 Future Enhancements

- Complete and document the 85,000-record benchmark.
- Add configurable benchmark settings.
- Expand automated unit and edge-case tests.
- Add GitHub Actions for continuous integration.
- Improve recommendation explainability.
- Add more advanced semantic job matching.
- Generate performance and memory comparison reports.

## 👩‍💻 Author

**Aswini R I**

B.E. Computer Science and Engineering  
V.S.B. College of Engineering Technical Campus  
2028 Batch

<p align="left">
  <a href="https://github.com/Aswini-ox">
    <img src="https://img.shields.io/badge/GitHub-Aswini--ox-181717?style=for-the-badge&logo=github" />
  </a>
  <a href="https://github.com/Aswini-ox/Job-Skill-Recommendation-System">
    <img src="https://img.shields.io/badge/Project-Repository-blue?style=for-the-badge&logo=github" />
  </a>
</p>

---

<p align="center">
  **Built with Python, NumPy, and a passion for AI-powered career technology.**
</p>

<p align="center">
  ⭐ If you find this project interesting, consider giving it a star!
</p>
