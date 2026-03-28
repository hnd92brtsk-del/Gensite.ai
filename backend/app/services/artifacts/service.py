import json
import shutil
from pathlib import Path
from re import sub

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.entities import Artifact, Stage, SystemSetting
from app.services.providers.base import ProviderResponse


class ArtifactService:
    def __init__(self) -> None:
        self.settings = get_settings()

    def save_stage_outputs(
        self,
        session: Session,
        project_id: int,
        run_id: int,
        stage: Stage,
        response: ProviderResponse,
    ) -> list[Artifact]:
        stage_dir = self.get_stage_dir(session, project_id, run_id, stage.key)
        stage_dir.mkdir(parents=True, exist_ok=True)
        artifacts: list[Artifact] = []

        for payload in response.artifacts:
            path = stage_dir / self._safe_name(payload.file_name)
            if payload.content_type == "application/json":
                try:
                    parsed = json.loads(payload.content)
                    path.write_text(json.dumps(parsed, indent=2), encoding="utf-8")
                except json.JSONDecodeError:
                    path.write_text(payload.content, encoding="utf-8")
            else:
                path.write_text(payload.content, encoding="utf-8")
            artifact = Artifact(
                project_id=project_id,
                run_id=run_id,
                stage_id=stage.id,
                kind=payload.kind,
                title=payload.title,
                file_path=str(path),
                content_type=payload.content_type,
            )
            session.add(artifact)
            artifacts.append(artifact)

        return artifacts

    def purge_stage_outputs(self, session: Session, project_id: int, run_id: int, stage_key: str, stage_id: int) -> None:
        session.execute(delete(Artifact).where(Artifact.stage_id == stage_id))
        stage_dir = self.get_stage_dir(session, project_id, run_id, stage_key)
        resolved = stage_dir.resolve()
        root = self._artifact_root(session).resolve()
        if resolved.exists() and root in resolved.parents:
            shutil.rmtree(resolved, ignore_errors=True)

    def get_stage_dir(self, session: Session, project_id: int, run_id: int, stage_key: str) -> Path:
        return self._artifact_root(session) / str(project_id) / str(run_id) / stage_key

    def read_artifact_content(self, artifact: Artifact) -> str:
        path = Path(artifact.file_path)
        if not path.exists():
            return ""
        return path.read_text(encoding="utf-8")

    def list_stage_artifacts(self, session: Session, stage_id: int) -> list[Artifact]:
        return session.scalars(select(Artifact).where(Artifact.stage_id == stage_id).order_by(Artifact.created_at)).all()

    @staticmethod
    def _safe_name(value: str) -> str:
        return sub(r"[^a-zA-Z0-9._-]+", "-", value).strip("-").lower() or "artifact.txt"

    def _artifact_root(self, session: Session) -> Path:
        setting = session.get(SystemSetting, 1)
        if setting and setting.artifact_root:
            return Path(setting.artifact_root)
        return Path(self.settings.artifact_root)
