# Campus Career Hub

A full-stack career workspace for students to organise internship applications, skills, certificates, interviews and portfolio projects.

<p align="center">
  <a href="https://itsdivyanshux23.github.io/college/"><strong>Open the live website →</strong></a>
</p>

![React](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-3178C6)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57)
![CI](https://github.com/itsdivyanshux23/college/actions/workflows/campus-career-hub.yml/badge.svg)

## What it does

- **Career dashboard** — application pipeline, response rate, activity chart and upcoming interviews.
- **Application tracker** — create opportunities, search them and update their status.
- **Skills profile** — record skills and proficiency levels.
- **Certificates** — store issuer, date and credential link.
- **Interview planner** — save date, format and preparation notes.
- **Project portfolio** — describe projects and link GitHub repositories or live demos.
- **Job description matcher** — compare a job description against your saved skills and view likely keyword gaps.
- **PDF report** — export a career snapshot.
- **Account isolation** — authenticated API records are scoped to the signed-in user.

## Technology

| Layer | Stack |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| UI and charts | Custom responsive CSS, Lucide, Recharts |
| PDF export | jsPDF |
| Backend | Python, FastAPI, Pydantic |
| Database | SQLAlchemy, SQLite (PostgreSQL can be configured) |
| Authentication | JWT, PBKDF2-SHA256 password hashing |
| CI | GitHub Actions |

## Run locally

Requirements: Python 3.10+ and Node.js 18+.

### Backend — Windows PowerShell

```powershell
cd campus-career-hub/backend
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload
```

### Backend — macOS / Linux

```bash
cd campus-career-hub/backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

API documentation: http://localhost:8000/docs

### Frontend

Open another terminal:

```bash
cd campus-career-hub/frontend
npm install
npm run dev
```

Open http://localhost:5173.

The frontend uses `http://localhost:8000/api` by default. Set `VITE_API_URL` when the backend is hosted elsewhere.

## Deploy the API and connect the live frontend

The repository includes a Render Blueprint at the root (`render.yaml`). It defines the FastAPI service, health check, generated secret and GitHub Pages CORS origin.

1. Connect the **Render** app and create a Blueprint from this repository's `main` branch. Review the service settings before deploying.
2. After Render finishes, copy the service's public HTTPS URL. Check that `/health` returns JSON with `"status": "ok"`.
3. In GitHub, open **Settings → Secrets and variables → Actions → Variables**, create `VITE_API_URL`, and set it to the service URL ending in `/api` (for example, `https://your-service.onrender.com/api`).
4. Make a small change under `campus-career-hub/frontend/` and push it to `main` to trigger the Pages build with that variable.

If `VITE_API_URL` is missing, the app now shows a clear backend-configuration message instead of trying to call the visitor's own `localhost`.

**Free demo limitation:** the Render free web service sleeps after inactivity and its local filesystem is temporary. The included SQLite database is therefore suitable only for a demo; records can be lost after restarts or redeployments. Use a persistent hosted PostgreSQL database before storing important user information.

## Configuration and deployment

Copy `campus-career-hub/backend/.env.example` to `.env` and set a long random `SECRET_KEY` before deploying the API. Configure `CORS_ORIGINS` for the deployed frontend origin. Use a persistent PostgreSQL database for production.

The GitHub Pages frontend is static. **Registration, login, matching and saved records require the FastAPI backend to be deployed separately.** Add a repository Actions variable named `VITE_API_URL` with the public API base URL (ending in `/api`) before rebuilding the frontend.

## Checks

```bash
# Backend
cd campus-career-hub/backend
python -m pytest

# Frontend
cd ../frontend
npm install
npm run build
```

## Repository layout

```text
campus-career-hub/
├── backend/
│   ├── app/             # API, models, validation, authentication
│   └── tests/           # backend unit tests
└── frontend/
    └── src/             # React application
```

The job matcher is a transparent keyword overlap helper, not an AI hiring prediction or a guarantee of suitability. Keep your listed proficiency levels accurate and be ready to demonstrate them.
