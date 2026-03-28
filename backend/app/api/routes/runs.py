from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_orchestrator
from app.core.database import get_db
from app.core.enums import StageStatus
from app.models.entities import Run, Stage
from app.schemas import ActionResponse, RunCreate, RunRead, StageSummaryRead
from app.services.orchestrator.service import OrchestratorService


router = APIRouter(prefix="/runs", tags=["runs"])


def _serialize_run(run: Run) -> RunRead:
    stages = []
    for stage in run.stages:
        stages.append(
            StageSummaryRead.model_validate(
                {
                    **stage.__dict__,
                    "artifact_count": len(stage.artifacts),
                    "assigned_agent": stage.assigned_agent,
                }
            )
        )
    return RunRead.model_validate(
        {
            **run.__dict__,
            "project": run.project,
            "stage_count": len(run.stages),
            "completed_stage_count": len([stage for stage in run.stages if stage.status == StageStatus.COMPLETED]),
            "waiting_stage_count": len([stage for stage in run.stages if stage.status == StageStatus.WAITING_FOR_APPROVAL]),
            "stages": stages,
        }
    )


@router.get("", response_model=list[RunRead])
def list_runs(project_id: int | None = None, session: Session = Depends(get_db)) -> list[RunRead]:
    query = select(Run).options(
        joinedload(Run.project),
        joinedload(Run.stages).joinedload(Stage.assigned_agent),
        joinedload(Run.stages).joinedload(Stage.artifacts),
    )
    if project_id is not None:
        query = query.where(Run.project_id == project_id)
    runs = session.scalars(query.order_by(Run.updated_at.desc())).unique().all()
    return [_serialize_run(run) for run in runs]


@router.post("", response_model=RunRead)
def create_run(
    payload: RunCreate,
    session: Session = Depends(get_db),
    orchestrator: OrchestratorService = Depends(get_orchestrator),
) -> RunRead:
    run = orchestrator.create_run(session, payload)
    refreshed = session.scalar(
        select(Run)
        .where(Run.id == run.id)
        .options(
            joinedload(Run.project),
            joinedload(Run.stages).joinedload(Stage.assigned_agent),
            joinedload(Run.stages).joinedload(Stage.artifacts),
        )
    )
    return _serialize_run(refreshed)


@router.get("/{run_id}", response_model=RunRead)
def get_run(run_id: int, session: Session = Depends(get_db)) -> RunRead:
    run = session.scalar(
        select(Run)
        .where(Run.id == run_id)
        .options(
            joinedload(Run.project),
            joinedload(Run.stages).joinedload(Stage.assigned_agent),
            joinedload(Run.stages).joinedload(Stage.artifacts),
        )
    )
    if run is None:
        raise HTTPException(status_code=404, detail="Run not found")
    return _serialize_run(run)


@router.post("/{run_id}/start", response_model=ActionResponse)
def start_run(
    run_id: int,
    session: Session = Depends(get_db),
    orchestrator: OrchestratorService = Depends(get_orchestrator),
) -> ActionResponse:
    orchestrator.start_run(session, run_id)
    return ActionResponse(message="Run started")


@router.post("/{run_id}/pause", response_model=ActionResponse)
def pause_run(
    run_id: int,
    session: Session = Depends(get_db),
    orchestrator: OrchestratorService = Depends(get_orchestrator),
) -> ActionResponse:
    orchestrator.pause_run(session, run_id)
    return ActionResponse(message="Run paused")


@router.post("/{run_id}/resume", response_model=ActionResponse)
def resume_run(
    run_id: int,
    session: Session = Depends(get_db),
    orchestrator: OrchestratorService = Depends(get_orchestrator),
) -> ActionResponse:
    orchestrator.resume_run(session, run_id)
    return ActionResponse(message="Run resumed")


@router.post("/{run_id}/cancel", response_model=ActionResponse)
def cancel_run(
    run_id: int,
    session: Session = Depends(get_db),
    orchestrator: OrchestratorService = Depends(get_orchestrator),
) -> ActionResponse:
    orchestrator.cancel_run(session, run_id)
    return ActionResponse(message="Run canceled")
