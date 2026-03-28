from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.entities import RunEvent
from app.schemas import RunEventRead


router = APIRouter(tags=["events"])


@router.get("/runs/{run_id}/events", response_model=list[RunEventRead])
def list_run_events(run_id: int, session: Session = Depends(get_db)) -> list[RunEvent]:
    return session.scalars(
        select(RunEvent).where(RunEvent.run_id == run_id).order_by(RunEvent.created_at.asc(), RunEvent.id.asc())
    ).all()
