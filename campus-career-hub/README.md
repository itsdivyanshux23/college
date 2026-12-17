# Campus Career Hub

A full-stack student career management platform for applications, skills, certifications, interviews and projects. Includes a job-description skill matcher and PDF career report.

## Features
- Secure registration/login; each account sees only its own records.
- Dashboard with application pipeline, response rate, trends and upcoming interviews.
- Create, search, update status and delete job/internship applications.
- Track skills, proficiency, certificates, interviews and portfolio projects.
- Compare saved skills with a job description and identify gaps.
- Export a career snapshot as PDF.
- Responsive dark UI for desktop and mobile.

## Stack
React 18 · TypeScript · Vite · Recharts · Lucide · jsPDF · FastAPI · Pydantic · SQLAlchemy · SQLite · JWT

## Run locally
Requirements: Python 3.10+ and Node.js 18+.

### API (Windows PowerShell)
```powershell
cd backend
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload
```

### API (macOS / Linux)
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

API docs: http://localhost:8000/docs

### Frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. The frontend defaults to `http://localhost:8000/api`; set `VITE_API_URL` to change it.

## Configuration
Copy `backend/.env.example` to `backend/.env`. Set `SECRET_KEY` to a long random value before deploying. Set `CORS_ORIGINS` to your frontend origin(s). Use PostgreSQL via `DATABASE_URL` for production rather than a local SQLite file.

## Checks
```bash
cd backend && python -m pytest
cd ../frontend && npm install && npm run build
```

The matcher is a transparent keyword/skill overlap helper, not an AI hiring prediction system. Create your own account to begin; no shared demo password or sample personal data is included.
