from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.entities import Agent, Project, SystemSetting


def seed_database(session: Session) -> None:
    settings = get_settings()
    setting = session.get(SystemSetting, 1)
    if setting is None:
        setting = SystemSetting(
            id=1,
            mock_mode=settings.mock_mode,
            openai_api_key=settings.openai_api_key,
            anthropic_api_key=settings.anthropic_api_key,
            gemini_api_key=settings.gemini_api_key,
            local_openai_base_url=settings.local_openai_base_url,
            artifact_root=str(Path(settings.artifact_root)),
            default_output_folder=str(Path(settings.default_output_folder)),
        )
        session.add(setting)

    agent_configs = [
        {
            "key": "reference_analyst",
            "name": "Reference Analyst",
            "role": "Researches the task, references, risks, and anti-patterns.",
            "provider_name": "MockProvider",
            "model_name": "mock-research-v1",
            "system_prompt": "You are a rigorous reference analyst. Produce grounded findings, assumptions, and anti-references.",
            "temperature": 0.2,
            "requires_approval": False,
        },
        {
            "key": "ux_architect",
            "name": "UX Architect",
            "role": "Translates requirements into operator flows and IA.",
            "provider_name": "MockProvider",
            "model_name": "mock-ux-v1",
            "system_prompt": "You are a UX architect for operations software. Focus on clarity, workflow, and decision points.",
            "temperature": 0.3,
            "requires_approval": False,
        },
        {
            "key": "design_system_agent",
            "name": "Design System Agent",
            "role": "Defines visual system guidance and control-room UI direction.",
            "provider_name": "MockProvider",
            "model_name": "mock-design-v1",
            "system_prompt": "You design serious internal tools with strong hierarchy and calm, operational styling.",
            "temperature": 0.35,
            "requires_approval": True,
        },
        {
            "key": "frontend_builder",
            "name": "Frontend Builder",
            "role": "Produces implementation plans and UI building guidance.",
            "provider_name": "MockProvider",
            "model_name": "mock-code-v1",
            "system_prompt": "You are a production-focused frontend and full-stack builder. Break work into coherent implementation deliverables.",
            "temperature": 0.25,
            "requires_approval": False,
        },
        {
            "key": "critic_reviewer",
            "name": "Critic Reviewer",
            "role": "Reviews outputs, surfaces gaps, and records verification items.",
            "provider_name": "MockProvider",
            "model_name": "mock-qa-v1",
            "system_prompt": "You are a critical reviewer. Produce concrete QA findings and validation checks.",
            "temperature": 0.15,
            "requires_approval": False,
        },
    ]

    for config in agent_configs:
        existing = session.scalar(select(Agent).where(Agent.key == config["key"]))
        if existing is None:
            session.add(Agent(**config))

    if session.scalar(select(Project).where(Project.name == "Sample AI Website Launch")) is None:
        session.add(
            Project(
                name="Sample AI Website Launch",
                description="A seeded project used to demonstrate the local-first orchestration pipeline.",
                repo_path="",
                default_pipeline_template="default",
                output_root=str(Path(settings.default_output_folder) / "sample-ai-website-launch"),
            )
        )

    session.commit()
