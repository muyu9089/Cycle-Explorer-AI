# Cycle Explorer AI

Cycle Explorer AI is an AI-assisted cycling route exploration web application for road cyclists.

The system follows one core rule: AI may select and combine validated map-road segments, but it must not create coordinates, roads, or GPX files directly.

## Project Structure

```text
frontend/  Next.js + TypeScript + TailwindCSS app
backend/   FastAPI app
```

## Current Milestone

REQ-002: map integration.

- AMap JS API loading from `NEXT_PUBLIC_AMAP_JS_API_KEY`
- Optional AMap security code from `NEXT_PUBLIC_AMAP_SECURITY_JS_CODE`
- Map display, click-to-select, automatic geolocation, and place search
- Mock map fallback when no public AMap key is configured

## Local Development

### Frontend

```bash
cd frontend
npm install
npm run dev
```

For real AMap rendering, create `frontend/.env.local`:

```bash
NEXT_PUBLIC_AMAP_JS_API_KEY=your_amap_js_key
NEXT_PUBLIC_AMAP_SECURITY_JS_CODE=your_security_js_code
```

Without these values, the app falls back to an interactive mock map so the start-point selection flow remains testable.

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
