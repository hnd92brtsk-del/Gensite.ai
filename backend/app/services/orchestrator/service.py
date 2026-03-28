from datetime import datetime, timezone
from time import sleep

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.database import SessionLocal
from app.core.enums import EventLevel, RunStatus, StageStatus
from app.models.entities import Agent, Artifact, Project, Run, RunEvent, Stage, SystemSetting
from app.schemas import RunCreate, SettingsUpdate
from app.services.agents.service import AgentResolutionService
from app.services.artifacts.service import ArtifactService
from app.services.jobs.runner import JobRunner
from app.services.orchestrator.pipeline import DEFAULT_PIPELINE_TEMPLATE, get_pipeline
from app.services.providers.registry import ProviderRegistry


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class OrchestratorService:
    def __init__(self, job_runner: JobRunner) -> None:
        self.job_runner = job_runner
        self.providers = ProviderRegistry()
        self.agent_service = AgentResolutionService()
        self.artifact_service = ArtifactService()
        self.job_runner.set_processor(self.process_run)

    def create_run(self, session: Session, payload: RunCreate) -> Run:
        project = session.get(Project, payload.project_id)
        if project is None:
            raise HTTPException(status_code=404, detail="Project not found")

        run = Run(
            project_id=payload.project_id,
            title=payload.title,
            main_task=payload.main_task,
            references_text=payload.references_text,
            constraints_text=payload.constraints_text,
            notes=payload.notes,
            pipeline_template=payload.pipeline_template or project.default_pipeline_template or DEFAULT_PIPELINE_TEMPLATE,
            status=RunStatus.PENDING,
        )
        session.add(run)
        session.flush()

        self._build_stage_plan(session, run)
        self._log_event(session, run.id, None, EventLevel.INFO, "Run created", {"title": run.title})
        session.commit()
        session.refresh(run)
        return run

    def _build_stage_plan(self, session: Session, run: Run) -> None:
        for index, blueprint in enumerate(get_pipeline(run.pipeline_template)):
            agent = session.scalar(select(Agent).where(Agent.key == blueprint.default_agent_key))
            provider_name = agent.provider_name if agent else "MockProvider"
            model_name = agent.model_name if agent else "mock-orchestrator-v1"
            stage = Stage(
                run_id=run.id,
                order_index=index,
                key=blueprint.key,
                name=blueprint.name,
                status=StageStatus.PENDING,
                assigned_agent_id=agent.id if agent else None,
                provider_name=provider_name,
                model_name=model_name,
                requires_approval=blueprint.requires_approval or (agent.requires_approval if agent else False),
            )
            session.add(stage)

    def start_run(self, session: Session, run_id: int) -> Run:
        run = session.get(Run, run_id)
        if run is None:
            raise HTTPException(status_code=404, detail="Run not found")
        if run.status == RunStatus.COMPLETED:
            raise HTTPException(status_code=400, detail="Completed runs must be rerun from a stage")
        if run.started_at is None:
            run.started_at = utcnow()
        run.status = RunStatus.RUNNING
        run.ended_at = None
        self._log_event(session, run.id, None, EventLevel.INFO, "Run started", None)
        session.commit()
        self.job_runner.submit_run(run.id)
        return run

    def pause_run(self, session: Session, run_id: int) -> Run:
        run = self._require_run(session, run_id)
        run.status = RunStatus.PAUSED
        self._log_event(session, run.id, None, EventLevel.INFO, "Run paused", None)
        session.commit()
        return run

    def resume_run(self, session: Session, run_id: int) -> Run:
        run = self._require_run(session, run_id)
        run.status = RunStatus.RUNNING
        self._log_event(session, run.id, None, EventLevel.INFO, "Run resumed", None)
        session.commit()
        self.job_runner.submit_run(run.id)
        return run

    def cancel_run(self, session: Session, run_id: int) -> Run:
        run = self._require_run(session, run_id)
        run.status = RunStatus.CANCELED
        run.ended_at = utcnow()
        for stage in run.stages:
            if stage.status in {StageStatus.PENDING, StageStatus.WAITING_FOR_APPROVAL}:
                stage.status = StageStatus.SKIPPED
        self._log_event(session, run.id, None, EventLevel.WARNING, "Run canceled", None)
        session.commit()
        return run

    def approve_stage(self, session: Session, stage_id: int) -> Stage:
        stage = self._require_stage(session, stage_id)
        if stage.status != StageStatus.WAITING_FOR_APPROVAL:
            raise HTTPException(status_code=400, detail="Stage is not awaiting approval")
        stage.status = StageStatus.COMPLETED
        stage.approved_by_user = True
        stage.approval_timestamp = utcnow()
        stage.run.status = RunStatus.RUNNING
        self._log_event(session, stage.run_id, stage.id, EventLevel.INFO, "Stage approved", {"stage": stage.name})
        session.commit()
        self.job_runner.submit_run(stage.run_id)
        return stage

    def reject_stage(self, session: Session, stage_id: int) -> Stage:
        stage = self._require_stage(session, stage_id)
        if stage.status != StageStatus.WAITING_FOR_APPROVAL:
            raise HTTPException(status_code=400, detail="Stage is not awaiting approval")
        stage.approved_by_user = False
        stage.approval_timestamp = utcnow()
        stage.run.status = RunStatus.WAITING_FOR_APPROVAL
        self._log_event(
            session,
            stage.run_id,
            stage.id,
            EventLevel.WARNING,
            "Stage rejected and remains blocked",
            {"stage": stage.name},
        )
        session.commit()
        return stage

    def rerun_stage(self, session: Session, stage_id: int) -> Stage:
        stage = self._require_stage(session, stage_id)
        run = stage.run
        project_id = run.project_id
        reset_stages = [item for item in run.stages if item.order_index >= stage.order_index]
        for item in reset_stages:
            self.artifact_service.purge_stage_outputs(session, project_id, run.id, item.key, item.id)
            item.status = StageStatus.PENDING
            item.input_snapshot_json = None
            item.output_summary = ""
            item.raw_response_text = ""
            item.started_at = None
            item.ended_at = None
            item.approved_by_user = None
            item.approval_timestamp = None
        run.status = RunStatus.RUNNING
        run.ended_at = None
        self._log_event(
            session,
            run.id,
            stage.id,
            EventLevel.INFO,
            "Stage rerun requested; downstream stages reset",
            {"stage": stage.name},
        )
        session.commit()
        self.job_runner.submit_run(run.id)
        return stage

    def mark_stage_failed(self, session: Session, stage_id: int) -> Stage:
        stage = self._require_stage(session, stage_id)
        stage.status = StageStatus.FAILED
        stage.ended_at = utcnow()
        stage.run.status = RunStatus.FAILED
        stage.run.ended_at = utcnow()
        self._log_event(session, stage.run_id, stage.id, EventLevel.ERROR, "Stage marked failed by user", None)
        session.commit()
        return stage

    def get_settings(self, session: Session) -> SystemSetting:
        setting = session.get(SystemSetting, 1)
        if setting is None:
            raise HTTPException(status_code=404, detail="Settings not initialized")
        return setting

    def update_settings(self, session: Session, payload: SettingsUpdate) -> SystemSetting:
        setting = self.get_settings(session)
        setting.mock_mode = payload.mock_mode
        setting.openai_api_key = payload.openai_api_key
        setting.anthropic_api_key = payload.anthropic_api_key
        setting.gemini_api_key = payload.gemini_api_key
        setting.local_openai_base_url = payload.local_openai_base_url
        setting.artifact_root = payload.artifact_root
        setting.default_output_folder = payload.default_output_folder
        session.commit()
        session.refresh(setting)
        return setting

    def process_run(self, run_id: int) -> None:
        while True:
            with SessionLocal() as session:
                run = session.scalar(
                    select(Run)
                    .where(Run.id == run_id)
                    .options(
                        joinedload(Run.project),
                        joinedload(Run.stages).joinedload(Stage.assigned_agent),
                    )
                )
                if run is None:
                    return

                if run.status in {RunStatus.CANCELED, RunStatus.COMPLETED, RunStatus.FAILED}:
                    return

                if run.status == RunStatus.PAUSED:
                    sleep(1.0)
                    continue

                waiting_stage = next((stage for stage in run.stages if stage.status == StageStatus.WAITING_FOR_APPROVAL), None)
                if waiting_stage is not None:
                    run.status = RunStatus.WAITING_FOR_APPROVAL
                    session.commit()
                    return

                next_stage = self._find_next_stage(run)
                if next_stage is None:
                    if all(stage.status == StageStatus.COMPLETED for stage in run.stages):
                        run.status = RunStatus.COMPLETED
                        run.ended_at = utcnow()
                        self._log_event(session, run.id, None, EventLevel.INFO, "Run completed", None)
                        session.commit()
                    return

                try:
                    self._execute_stage(session, run, next_stage)
                except Exception as exc:  # noqa: BLE001
                    next_stage.status = StageStatus.FAILED
                    next_stage.ended_at = utcnow()
                    run.status = RunStatus.FAILED
                    run.ended_at = utcnow()
                    self._log_event(
                        session,
                        run.id,
                        next_stage.id,
                        EventLevel.ERROR,
                        f"Stage failed: {exc}",
                        {"stage": next_stage.name},
                    )
                    session.commit()
                    return

    def _execute_stage(self, session: Session, run: Run, stage: Stage) -> None:
        stage.status = StageStatus.RUNNING
        stage.started_at = utcnow()
        stage.ended_at = None
        run.status = RunStatus.RUNNING
        self._log_event(session, run.id, stage.id, EventLevel.INFO, "Stage started", {"stage": stage.name})
        session.commit()

        request = self.agent_service.build_provider_request(session, run, stage)
        stage.input_snapshot_json = request.model_dump(mode="json")
        runtime_settings = self.get_settings(session)
        provider = self.providers.get(stage.provider_name if not runtime_settings.mock_mode else "MockProvider")
        response = provider.generate(request, runtime_settings)

        self.artifact_service.purge_stage_outputs(session, run.project_id, run.id, stage.key, stage.id)
        self.artifact_service.save_stage_outputs(session, run.project_id, run.id, stage, response)

        stage.output_summary = response.summary
        stage.raw_response_text = response.raw_text
        stage.ended_at = utcnow()
        if stage.requires_approval:
            stage.status = StageStatus.WAITING_FOR_APPROVAL
            run.status = RunStatus.WAITING_FOR_APPROVAL
            self._log_event(
                session,
                run.id,
                stage.id,
                EventLevel.WARNING,
                "Stage awaiting user approval",
                {"stage": stage.name},
            )
        else:
            stage.status = StageStatus.COMPLETED
            run.status = RunStatus.RUNNING
            self._log_event(session, run.id, stage.id, EventLevel.INFO, "Stage completed", {"stage": stage.name})
        session.commit()

    @staticmethod
    def _find_next_stage(run: Run) -> Stage | None:
        for stage in run.stages:
            if stage.status == StageStatus.PENDING:
                previous = [item for item in run.stages if item.order_index < stage.order_index]
                if all(item.status == StageStatus.COMPLETED for item in previous):
                    return stage
        return None

    @staticmethod
    def _log_event(
        session: Session,
        run_id: int,
        stage_id: int | None,
        level: EventLevel,
        message: str,
        metadata: dict | None,
    ) -> RunEvent:
        event = RunEvent(
            run_id=run_id,
            stage_id=stage_id,
            level=level.value if isinstance(level, EventLevel) else str(level),
            message=message,
            metadata_json=metadata,
        )
        session.add(event)
        return event

    @staticmethod
    def _require_run(session: Session, run_id: int) -> Run:
        run = session.scalar(select(Run).where(Run.id == run_id).options(joinedload(Run.stages)))
        if run is None:
            raise HTTPException(status_code=404, detail="Run not found")
        return run

    @staticmethod
    def _require_stage(session: Session, stage_id: int) -> Stage:
        stage = session.scalar(
            select(Stage)
            .where(Stage.id == stage_id)
            .options(joinedload(Stage.run).joinedload(Run.stages), joinedload(Stage.assigned_agent))
        )
        if stage is None:
            raise HTTPException(status_code=404, detail="Stage not found")
        return stage
