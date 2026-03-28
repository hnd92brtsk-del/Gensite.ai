from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.entities import Agent, Artifact, Run, Stage
from app.services.providers.base import ProviderRequest


class AgentResolutionService:
    def build_provider_request(self, session: Session, run: Run, stage: Stage) -> ProviderRequest:
        agent = stage.assigned_agent
        if agent is None:
            agent = session.scalar(select(Agent).where(Agent.key == stage.key))
        if agent is None:
            raise ValueError(f"No agent configured for stage {stage.key}")

        prior_artifacts = self._load_prior_artifacts(session, run.id, stage.order_index)

        return ProviderRequest(
            run_id=run.id,
            stage_key=stage.key,
            stage_name=stage.name,
            project_name=run.project.name,
            task=run.main_task,
            references=run.references_text,
            constraints=run.constraints_text,
            notes=run.notes,
            agent_name=agent.name,
            agent_role=agent.role,
            system_prompt=agent.system_prompt,
            provider_name=stage.provider_name,
            model_name=stage.model_name,
            prior_artifacts=prior_artifacts,
        )

    def _load_prior_artifacts(self, session: Session, run_id: int, order_index: int) -> list[dict[str, str]]:
        artifacts = session.scalars(
            select(Artifact)
            .join(Stage, Artifact.stage_id == Stage.id)
            .where(Stage.run_id == run_id, Stage.order_index < order_index)
            .order_by(Stage.order_index, Artifact.created_at)
        ).all()
        result: list[dict[str, str]] = []
        for artifact in artifacts:
            content = ""
            path = Path(artifact.file_path)
            if path.exists():
                content = path.read_text(encoding="utf-8")
            result.append(
                {
                    "id": str(artifact.id),
                    "title": artifact.title,
                    "kind": artifact.kind,
                    "content": content[:5000],
                    "file_path": artifact.file_path,
                }
            )
        return result
