# Cycle Explorer AI

Cycle Explorer AI is an AI-assisted cycling route exploration web application for road cyclists.

The system follows one core rule: AI may select and combine validated map-road segments, but it must not create coordinates, roads, or GPX files directly.

## Project Structure

```text
frontend/  Next.js + TypeScript + TailwindCSS app
backend/   FastAPI app
```

## Current Milestone

REQ-001: project initialization.

- Frontend skeleton
- Backend skeleton
- Backend health check at `/health`
- Environment variable examples

## Local Development

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Then open:

- Frontend: http://localhost:3000
- Backend health: http://localhost:8000/health

## MVP Decisions

- Mock/fallback implementations are allowed for local development.
- Elevation-related requirements are dropped from the MVP.
- PostgreSQL is the selected database for later phases, but it is not required for REQ-001.
- Weather API should prefer AMap Weather and keep keys on the backend.
