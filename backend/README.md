# Techlinx Connect Backend (FastAPI)

## Run locally
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env   # Windows; use cp on macOS/Linux
uvicorn app.main:app --reload
```
API docs: http://localhost:8000/docs
Health: http://localhost:8000/health

SQLite is the default for a quick local run. Set `DATABASE_URL` in `.env` for PostgreSQL.
For PostgreSQL install `psycopg[binary]` and use a `postgresql+psycopg://...` URL.

## Endpoints
- `GET/POST /api/v1/connections`
- `DELETE /api/v1/connections/{id}`
- `POST /api/v1/connections/{id}/test`
- `GET/POST /api/v1/workflows`
- `POST /api/v1/workflows/{id}/execute`
- `GET /api/v1/executions`
- `GET /api/v1/v1/candidates`
- `POST /api/v1/v1/candidates/normalize`
- `GET /api/v1/v1/jobs`
- `GET /api/v1/v1/employees`

## MVP boundary
REST endpoint reachability check and candidate canonical mapping are implemented.
SOAP, GraphQL, SFTP and webhook protocol interfaces are identified but not yet implemented.
Workflow execution currently performs a dry-run mapping and writes an execution record;
it does not dispatch data to Workday, Phenom or any external provider.
No production authentication, tenant isolation, secret vault, migrations, rate limiting,
or background queue is included yet. Add these before production use.
