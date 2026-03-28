from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_orchestrator
from app.core.database import get_db
from app.models.entities import Artifact, Run, Stage
from app.schemas import ActionResponse, ArtifactRead, StageRead, StageSummaryRead
from app.services.orchestrator.service import OrchestratorService


router = APIRouter(tags=["stages"])


def _serialize_stage(stage: Stage, session: Session) -> StageRead:
    output_artifacts = session.scalars(select(Artifact).where(Artifact.stage_id == stage.id).order_by(Artifact.created_at)).all()
    input_artifacts = session.scalars(
        select(Artifact)
        .join(Stage, Artifact.stage_id == Stage.id)
        .where(Stage.run_id == stage.run_id, Stage.order_index < stage.order_index)
        .order_by(Stage.order_index, Artifact.created_at)
    ).all()
    return StageRead.model_validate(
        {
            **stage.__dict__,
            "assigned_agent": stage.assigned_agent,
            "input_artifacts": [ArtifactRead.model_validate(artifact) for artifact in input_artifacts],
            "output_artifacts": [ArtifactRead.model_validate(artifact) for artifact in output_artifacts],
        }
    )


@router.get("/runs/{run_id}/stages", response_model=list[StageSummaryRead])
def list_run_stages(run_id: int, session: Session = Depends(get_db)) -> list[StageSummaryRead]:
    stages = session.scalars(
        select(Stage)
        .where(Stage.run_id == run_id)
        .options(joinedload(Stage.assigned_agent), joinedload(Stage.artifacts))
        .order_by(Stage.order_index)
    ).all()
    return [
        StageSummaryRead.model_validate(
            {
                **stage.__dict__,
                "artifact_count": len(stage.artifacts),
                "assigned_agent": stage.assigned_agent,
            }
        )
        for stage in stages
    ]


@router.get("/stages/{stage_id}", response_model=StageRead)
def get_stage(stage_id: int, session: Session = Depends(get_db)) -> StageRead:
    stage = session.scalar(
        select(Stage)
        .where(Stage.id == stage_id)
        .options(joinedload(Stage.assigned_agent), joinedload(Stage.run))
    )
    if stage is None:
        raise HTTPException(status_code=404, detail="Stage not found")
    return _serialize_stage(stage, session)


@router.post("/stages/{stage_id}/approve", response_model=ActionResponse)
def approve_stage(
    stage_id: int,
    session: Session = Depends(get_db),
    orchestrator: OrchestratorService = Depends(get_orchestrator),
) -> ActionResponse:
    orchestrator.approve_stage(session, stage_id)
    return ActionResponse(message="Stage approved")


@router.post("/stages/{stage_id}/reject", response_model=ActionResponse)
def reject_stage(
    stage_id: int,
    session: Session = Depends(get_db),
    orchestrator: OrchestratorService = Depends(get_orchestrator),
) -> ActionResponse:
    orchestrator.reject_stage(session, stage_id)
    return ActionResponse(message="Stage rejected")


@router.post("/stages/{stage_id}/rerun", response_model=ActionResponse)
def rerun_stage(
    stage_id: int,
    session: Session = Depends(get_db),
    orchestrator: OrchestratorService = Depends(get_orchestrator),
) -> ActionResponse:
    orchestrator.rerun_stage(session, stage_id)
    return ActionResponse(message="Stage rerun scheduled")


@router.post("/stages/{stage_id}/mark-failed", response_model=ActionResponse)
def mark_stage_failed(
    stage_id: int,
    session: Session = Depends(get_db),
    orchestrator: OrchestratorService = Depends(get_orchestrator),
) -> ActionResponse:
    orchestrator.mark_stage_failed(session, stage_id)
    return ActionResponse(message="Stage marked failed")
