# Techlinx Connect – Full-stack MVP source

## Project structure
- `frontend/` – React + TypeScript + Vite user interface
- `backend/` – FastAPI REST API, SQLAlchemy persistence, connector service foundation

## Start backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```
Backend docs: http://localhost:8000/docs

## Start frontend (second terminal)
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## What the backend actually implements
- Persistent connection, workflow and execution tables (SQLite by default; PostgreSQL URL configurable).
- Connection CRUD and REST endpoint reachability test.
- Workflow CRUD and dry-run execution with candidate canonical mapping.
- Execution history API.
- Initial unified Candidate, Job and Employee API routes.
- OpenAPI docs and CORS configuration.

## Important
The frontend is supplied as a React prototype. The backend APIs are independently runnable and documented.
The current UI still contains prototype-local demo state in several screens; the next wiring step is to replace those local handlers with calls to `frontend/src/api.ts`. The backend dry-run does not send candidate data to Workday or Phenom. SOAP, GraphQL, SFTP and webhook adapters, OAuth flows, vault integration, tenant security, background retries and production observability are planned implementation work, not complete features.
