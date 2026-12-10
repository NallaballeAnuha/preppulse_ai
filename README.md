PrepPulse AI — Resume Skill-Gap Analyzer & Mock Interviewer

A full-stack career preparation web application built with Django REST Framework, React, Tailwind CSS, and Google Gemini AI. Users upload a PDF resume and paste a job description to get an instant ATS match score, skill-gap breakdown, and a tailored 5-question technical mock interview with AI grading.

## Screenshots
### 1. ATS Match & Skill-Gap Report
![ATS Match Report](ATS%20Match%20&%20Skill-gap%20report.png)

### 2. AI Mock Interview Evaluation
![Mock Interview Evaluation](Mock%20Interview%20Evaluation%20report.png)

### 3. Recent Scans & Interviews History
![Recent Scans and Interviews](Recent%20scans%20and%20interviews.png)

Core Features

• PDF Resume Parsing: Extracts text cleanly from uploaded PDF resumes using PyMuPDF.
• ATS Match & Skill-Gap Report: Calculates match percentage against a job description, highlights matched vs. missing skills, and provides actionable resume tips.
• Role-Specific Mock Interview: Generates 5 technical questions tailored to the candidate's resume and target role, then grades responses with constructive feedback and ideal sample answers.
• JWT Auth & One-Click Demo Login: Secures user scan and interview history using SimpleJWT and Axios interceptors, plus a One-Click Demo Login for instant recruiter testing.

Tech Stack

• Backend: Python, Django, Django REST Framework, SimpleJWT, PyMuPDF, Google GenAI SDK
• Frontend: React (Vite), Tailwind CSS, Axios, Lucide React
• Database: SQLite (Local) / PostgreSQL (Production)

Architecture & Engineering Highlights

• Service-Layer Design: Isolated PDF extraction and Gemini API logic inside analyzer/services.py to keep Django API views clean and modular.
• Reliable AI Responses: Enforced structured JSON output with automatic retry logic and deterministic Python score calculation so the UI never breaks.

Quick Start (Local Setup)


1. Backend (Django)

bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
Use code with caution.
Create a backend/.env file with your keys:
env
SECRET_KEY=your_django_secret_key
GEMINI_API_KEY=your_gemini_api_key
Use code with caution.
Run migrations and start the server:
bash
python manage.py migrate
python manage.py runserver
Use code with caution.

2. Frontend (React)

bash
cd frontend
npm install
npm run dev
Use code with caution.
Open http://localhost:5173 and click One-Click Demo Login to test.
