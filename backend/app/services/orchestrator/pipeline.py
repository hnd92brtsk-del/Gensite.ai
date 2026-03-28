from dataclasses import dataclass


DEFAULT_PIPELINE_TEMPLATE = "default"


@dataclass(frozen=True)
class StageBlueprint:
    key: str
    name: str
    default_agent_key: str
    requires_approval: bool = False


DEFAULT_PIPELINE = [
    StageBlueprint("research", "Research", "reference_analyst"),
    StageBlueprint("ux", "UX", "ux_architect"),
    StageBlueprint("design", "Design", "design_system_agent", requires_approval=True),
    StageBlueprint("code", "Code", "frontend_builder"),
    StageBlueprint("qa", "QA", "critic_reviewer"),
]


def get_pipeline(template_name: str) -> list[StageBlueprint]:
    return DEFAULT_PIPELINE
