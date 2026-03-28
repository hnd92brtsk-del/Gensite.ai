from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class ProjectBase(BaseModel):
    name: str
    description: str = ""
    repo_path: str = ""
    default_pipeline_template: str = "default"
    output_root: str = ""


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(ProjectBase):
    pass


class ProjectRead(ProjectBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


class ArtifactRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    project_id: int
    run_id: int
    stage_id: int | None
    kind: str
    title: str
    file_path: str
    content_type: str
    created_at: datetime


class AgentBase(BaseModel):
    key: str
    name: str
    role: str
    provider_name: str
    model_name: str
    system_prompt: str
    temperature: float = 0.2
    requires_approval: bool = False
    is_enabled: bool = True


class AgentCreate(AgentBase):
    pass


class AgentUpdate(AgentBase):
    pass


class AgentRead(AgentBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


class StageSummaryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    run_id: int
    order_index: int
    key: str
    name: str
    status: str
    provider_name: str
    model_name: str
    output_summary: str
    started_at: datetime | None
    ended_at: datetime | None
    requires_approval: bool
    approved_by_user: bool | None
    approval_timestamp: datetime | None
    artifact_count: int = 0
    assigned_agent: AgentRead | None = None


class RunBase(BaseModel):
    project_id: int
    title: str
    main_task: str
    references_text: str = ""
    constraints_text: str = ""
    notes: str = ""
    pipeline_template: str = "default"


class RunCreate(RunBase):
    pass


class RunRead(RunBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: str
    created_at: datetime
    updated_at: datetime
    started_at: datetime | None
    ended_at: datetime | None
    project: ProjectRead | None = None
    stage_count: int = 0
    completed_stage_count: int = 0
    waiting_stage_count: int = 0
    stages: list[StageSummaryRead] = Field(default_factory=list)


class StageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    run_id: int
    order_index: int
    key: str
    name: str
    status: str
    provider_name: str
    model_name: str
    input_snapshot_json: dict[str, Any] | None
    output_summary: str
    raw_response_text: str
    started_at: datetime | None
    ended_at: datetime | None
    requires_approval: bool
    approved_by_user: bool | None
    approval_timestamp: datetime | None
    assigned_agent: AgentRead | None = None
    input_artifacts: list[ArtifactRead] = Field(default_factory=list)
    output_artifacts: list[ArtifactRead] = Field(default_factory=list)


class RunEventRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    run_id: int
    stage_id: int | None
    level: str
    message: str
    metadata_json: dict[str, Any] | None
    created_at: datetime


class ArtifactContentRead(BaseModel):
    artifact: ArtifactRead
    content: str


class SettingsRead(BaseModel):
    mock_mode: bool
    openai_api_key: str = ""
    anthropic_api_key: str = ""
    gemini_api_key: str = ""
    local_openai_base_url: str
    artifact_root: str
    default_output_folder: str


class SettingsUpdate(SettingsRead):
    pass


class ActionResponse(BaseModel):
    success: bool = True
    message: str

