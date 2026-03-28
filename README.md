# AI Orchestrator

AI Orchestrator is a local-first full-stack MVP for orchestrating multi-stage AI workflows with a human-in-the-loop control room. It is built for Windows-friendly local development in VS Code and runs without Docker.

## Stack

- Backend: Python 3.12, FastAPI, SQLAlchemy 2.x, SQLite
- Frontend: React, TypeScript, Vite, Tailwind CSS
- State: React Query for server data, Zustand for UI state
- Runtime mode: mock-first by default so the full pipeline works without external API keys

## What the MVP does

- Create projects with pipeline defaults and output paths
- Create runs from a high-level task, references, constraints, and notes
- Generate a five-stage pipeline:
  - Research
  - UX
  - Design
  - Code
  - QA
- Assign each stage to a seeded agent with provider/model metadata
- Execute stages through a provider abstraction and realistic mock outputs
- Pause at approval gates and resume after manual approval
- Persist artifacts to disk and index them in SQLite
- Show run logs, stage details, raw responses, and artifact content in the UI
- Rerun a stage and reset downstream stages

## Architecture

### Backend

- `backend/app/main.py`
  - FastAPI app setup, CORS, router registration, lifespan startup
- `backend/app/core/`
  - configuration, enums, and database initialization
- `backend/app/models/entities.py`
  - SQLAlchemy models for projects, runs, stages, agents, artifacts, run events, and settings
- `backend/app/services/providers/`
  - provider interface plus mock, stub, and registry implementations
- `backend/app/services/agents/service.py`
  - prepares provider requests by combining run context, agent prompt, and prior artifacts
- `backend/app/services/artifacts/service.py`
  - filesystem persistence and artifact indexing
- `backend/app/services/jobs/runner.py`
  - simple in-process job runner for stage execution
- `backend/app/services/orchestrator/service.py`
  - run creation, stage planning, lifecycle transitions, approvals, reruns, and event logging
- `backend/app/api/routes/`
  - REST endpoints for projects, runs, stages, agents, artifacts, events, and settings
- `backend/app/seed.py`
  - seeds the sample project, five default agents, and settings

### Frontend

- `frontend/src/App.tsx`
  - route map and layout wiring
- `frontend/src/app/layout/`
  - app shell, sidebar, and top bar
- `frontend/src/pages/`
  - dashboard, project detail, run detail, agents, artifacts, and settings screens
- `frontend/src/components/`
  - reusable orchestration UI primitives such as pipeline cards, inspector, logs, artifact viewer, tables, badges, and panels
- `frontend/src/lib/api.ts`
  - typed REST client used by React Query
- `frontend/src/store/ui.ts`
  - Zustand store for page header state and selected stage state

## File map

### Backend files

- `backend/requirements.txt`
- `backend/.env.example`
- `backend/app/__init__.py`
- `backend/app/main.py`
- `backend/app/seed.py`
- `backend/app/core/config.py`
- `backend/app/core/database.py`
- `backend/app/core/enums.py`
- `backend/app/models/__init__.py`
- `backend/app/models/entities.py`
- `backend/app/schemas.py`
- `backend/app/api/__init__.py`
- `backend/app/api/deps.py`
- `backend/app/api/routes/__init__.py`
- `backend/app/api/routes/projects.py`
- `backend/app/api/routes/runs.py`
- `backend/app/api/routes/stages.py`
- `backend/app/api/routes/agents.py`
- `backend/app/api/routes/artifacts.py`
- `backend/app/api/routes/events.py`
- `backend/app/api/routes/settings.py`
- `backend/app/services/providers/__init__.py`
- `backend/app/services/providers/base.py`
- `backend/app/services/providers/mock_provider.py`
- `backend/app/services/providers/stub_provider.py`
- `backend/app/services/providers/openai_provider.py`
- `backend/app/services/providers/anthropic_provider.py`
- `backend/app/services/providers/gemini_provider.py`
- `backend/app/services/providers/local_openai_compatible_provider.py`
- `backend/app/services/providers/registry.py`
- `backend/app/services/agents/__init__.py`
- `backend/app/services/agents/service.py`
- `backend/app/services/artifacts/__init__.py`
- `backend/app/services/artifacts/service.py`
- `backend/app/services/jobs/__init__.py`
- `backend/app/services/jobs/runner.py`
- `backend/app/services/orchestrator/__init__.py`
- `backend/app/services/orchestrator/pipeline.py`
- `backend/app/services/orchestrator/service.py`

### Frontend files

- `frontend/.env.example`
- `frontend/package.json`
- `frontend/vite.config.ts`
- `frontend/src/main.tsx`
- `frontend/src/App.tsx`
- `frontend/src/index.css`
- `frontend/src/types.ts`
- `frontend/src/lib/api.ts`
- `frontend/src/lib/utils.ts`
- `frontend/src/store/ui.ts`
- `frontend/src/app/use-page-header.ts`
- `frontend/src/app/layout/AppLayout.tsx`
- `frontend/src/app/layout/SidebarNav.tsx`
- `frontend/src/app/layout/TopBar.tsx`
- `frontend/src/components/Panel.tsx`
- `frontend/src/components/StatusBadge.tsx`
- `frontend/src/components/EmptyState.tsx`
- `frontend/src/components/ProjectCard.tsx`
- `frontend/src/components/RunCard.tsx`
- `frontend/src/components/StageCard.tsx`
- `frontend/src/components/StagePipeline.tsx`
- `frontend/src/components/StageInspector.tsx`
- `frontend/src/components/RunLogPanel.tsx`
- `frontend/src/components/ArtifactList.tsx`
- `frontend/src/components/ArtifactViewer.tsx`
- `frontend/src/components/AgentTable.tsx`
- `frontend/src/components/SettingsForm.tsx`
- `frontend/src/pages/DashboardPage.tsx`
- `frontend/src/pages/ProjectDetailPage.tsx`
- `frontend/src/pages/RunDetailPage.tsx`
- `frontend/src/pages/AgentsPage.tsx`
- `frontend/src/pages/ArtifactsPage.tsx`
- `frontend/src/pages/SettingsPage.tsx`

### Repo-level files

- `.gitignore`
- `README.md`

## Local setup

### 1. Backend

From the repo root:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend auto-initializes the SQLite database and seeds:

- 1 sample project
- 5 default agents
- mock-first settings

### 2. Frontend

From the repo root:

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

### 3. API base URL

By default the frontend uses `/api` with a Vite proxy to `http://localhost:8000`. If you want an explicit URL instead, set:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

## Mock-mode pipeline walkthrough

With backend and frontend running:

1. Open `http://localhost:5173`
2. Confirm the sample project appears on the dashboard
3. Use `Quick Start Run` and create a new run
4. Open the new run detail page
5. Click `Start`
6. Watch Research and UX complete automatically
7. Watch Design move to `waiting_for_approval`
8. Click `Approve` in the stage inspector
9. Watch Code and QA complete
10. Open `Artifacts` and inspect the generated markdown/text/json outputs
11. Return to the run detail page and click `Rerun` on a stage to reset downstream work

## Artifact storage

Artifacts are written to:

```text
./data/artifacts/{project_id}/{run_id}/{stage_key}/
```

Files are persisted as `.md`, `.txt`, or `.json` and indexed in SQLite for browsing through the UI.

## Notes

- The provider architecture is ready for real integrations, but the seeded configuration uses `MockProvider` so the app remains usable without API keys.
- The backend orchestration flow has been exercised locally with FastAPI `TestClient`.
- If your network is unstable during frontend dependency install, retry `npm install`; the source code is already wired to the backend and ready to build once dependencies finish installing.
