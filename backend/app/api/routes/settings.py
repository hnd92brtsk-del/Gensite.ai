from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_orchestrator
from app.core.database import get_db
from app.schemas import SettingsRead, SettingsUpdate
from app.services.orchestrator.service import OrchestratorService


router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("", response_model=SettingsRead)
def get_settings(
    session: Session = Depends(get_db),
    orchestrator: OrchestratorService = Depends(get_orchestrator),
) -> SettingsRead:
    settings_record = orchestrator.get_settings(session)
    return SettingsRead.model_validate(settings_record, from_attributes=True)


@router.put("", response_model=SettingsRead)
def update_settings(
    payload: SettingsUpdate,
    session: Session = Depends(get_db),
    orchestrator: OrchestratorService = Depends(get_orchestrator),
) -> SettingsRead:
    settings_record = orchestrator.update_settings(session, payload)
    return SettingsRead.model_validate(settings_record, from_attributes=True)
