from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import agents, artifacts, events, projects, runs, settings, stages
from app.core.config import get_settings
from app.core.database import SessionLocal, init_db
from app.seed import seed_database
from app.services.jobs.runner import JobRunner
from app.services.orchestrator.service import OrchestratorService


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    with SessionLocal() as session:
        seed_database(session)
    app.state.job_runner = JobRunner()
    app.state.orchestrator = OrchestratorService(app.state.job_runner)
    yield


settings_obj = get_settings()
app = FastAPI(title=settings_obj.app_name, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings_obj.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(projects.router, prefix=settings_obj.api_prefix)
app.include_router(runs.router, prefix=settings_obj.api_prefix)
app.include_router(stages.router, prefix=settings_obj.api_prefix)
app.include_router(agents.router, prefix=settings_obj.api_prefix)
app.include_router(artifacts.router, prefix=settings_obj.api_prefix)
app.include_router(events.router, prefix=settings_obj.api_prefix)
app.include_router(settings.router, prefix=settings_obj.api_prefix)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
