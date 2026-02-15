Backend (FastAPI)

Setup
- Create a virtual environment and install deps:
  - Windows (PowerShell):
    - python -m venv .venv
    - .venv\\Scripts\\activate
    - pip install -r requirements.txt

Env Vars
- Optional: set DATABASE_URL (defaults to sqlite:///./truthlens.db)
- To enable Tavily realtime search, set TAVILY_API_KEY

Run
- uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

Endpoints
- GET /api/health
- POST /api/auth/signup { email, password }
- POST /api/auth/login { email, password }
- POST /api/agent/ask { question, max_results? }
