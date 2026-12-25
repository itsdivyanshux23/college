# Campus Career Hub

A full-stack career workspace for students to organise internship applications, skills, certificates, interviews and portfolio projects.

<p align="center">
  <a href="https://itsdivyanshux23.github.io/college/"><strong>Open the live website →</strong></a>
</p>

![React](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-3178C6)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-4169E1)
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
| Database | SQLAlchemy, PostgreSQL on Render; SQLite for local development |
| Authentication | JWT, PBKDF2-SHA256 password hashing |
| CI | GitHub Actions |

## Run locally

Requirements: Python 3.10+ and Node.js 20.19+ or 22.12+ (required by the Vite 8 frontend).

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

During local development, the frontend uses `http://localhost:8000/api`. In the published site, `VITE_API_URL` must be configured; it never defaults to a visitor's own localhost.

## Deploy the API and connect the live frontend

The repository includes a Render Blueprint at the root (`render.yaml`). It defines a free FastAPI web service, a free Render Postgres database, a generated JWT secret, a health check and the GitHub Pages CORS origin. The Blueprint sets `APP_ENV=production` and generates `SECRET_KEY`; the API now refuses to start in production if that key is missing.

1. In Render, create a **Blueprint** from `itsdivyanshux23/college` on the `main` branch and select the repository's root `render.yaml`. Review the services and costs shown before confirming deployment.
2. Wait for the API service to deploy. Open `https://YOUR-SERVICE.onrender.com/health`; it should return JSON containing `"status": "ok"`.
3. In GitHub, open **Settings → Secrets and variables → Actions → Variables** and add `VITE_API_URL` with the API base URL ending in `/api`, for example `https://YOUR-SERVICE.onrender.com/api`.
4. Push a frontend change to `campus-career-hub/frontend/` (or manually run the `Build and publish Campus Career Hub` workflow) so the public website is rebuilt with that variable.

When `VITE_API_URL` is missing, the published app now gives a clear backend-configuration message. During local development, it still uses `http://localhost:8000/api`.

**Free-tier warning:** Render's free web services sleep after 15 minutes without traffic and take about a minute to wake. Free Render Postgres databases expire after 30 days. This setup is for a portfolio demo, not long-term storage of important personal data. Upgrade the database or use another persistent database before relying on it for real records.

## Configuration and deployment

For local development, copy `campus-career-hub/backend/.env.example` to `.env`. It sets `APP_ENV=development`; the local development fallback signing key is not suitable for production. Production deployments must set `APP_ENV=production` and provide a strong `SECRET_KEY`. The Render Blueprint does both through a generated secret. Render also supplies `DATABASE_URL` from its Postgres resource and configures `CORS_ORIGINS` through `render.yaml`.

GitHub Pages only serves the frontend. **Registration, login, skill matching and saved records need the separately deployed FastAPI service.**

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
