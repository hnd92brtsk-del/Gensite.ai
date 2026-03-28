from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.entities import Artifact
from app.schemas import ArtifactContentRead, ArtifactRead
from app.services.artifacts.service import ArtifactService


router = APIRouter(tags=["artifacts"])
artifact_service = ArtifactService()


@router.get("/artifacts", response_model=list[ArtifactRead])
def list_artifacts(
    project_id: int | None = None,
    run_id: int | None = None,
    stage_id: int | None = None,
    kind: str | None = None,
    session: Session = Depends(get_db),
) -> list[Artifact]:
    query = select(Artifact)
    if project_id is not None:
        query = query.where(Artifact.project_id == project_id)
    if run_id is not None:
        query = query.where(Artifact.run_id == run_id)
    if stage_id is not None:
        query = query.where(Artifact.stage_id == stage_id)
    if kind is not None:
        query = query.where(Artifact.kind == kind)
    return session.scalars(query.order_by(Artifact.created_at.desc())).all()


@router.get("/runs/{run_id}/artifacts", response_model=list[ArtifactRead])
def list_run_artifacts(run_id: int, session: Session = Depends(get_db)) -> list[Artifact]:
    return session.scalars(select(Artifact).where(Artifact.run_id == run_id).order_by(Artifact.created_at.desc())).all()


@router.get("/artifacts/{artifact_id}", response_model=ArtifactRead)
def get_artifact(artifact_id: int, session: Session = Depends(get_db)) -> Artifact:
    artifact = session.get(Artifact, artifact_id)
    if artifact is None:
        raise HTTPException(status_code=404, detail="Artifact not found")
    return artifact


@router.get("/artifacts/{artifact_id}/content", response_model=ArtifactContentRead)
def get_artifact_content(artifact_id: int, session: Session = Depends(get_db)) -> ArtifactContentRead:
    artifact = session.get(Artifact, artifact_id)
    if artifact is None:
        raise HTTPException(status_code=404, detail="Artifact not found")
    return ArtifactContentRead(artifact=ArtifactRead.model_validate(artifact), content=artifact_service.read_artifact_content(artifact))
