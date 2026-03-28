from abc import ABC, abstractmethod
from typing import Any

from pydantic import BaseModel, Field


class ArtifactPayload(BaseModel):
    kind: str
    title: str
    file_name: str
    content: str
    content_type: str = "text/markdown"


class ProviderRequest(BaseModel):
    run_id: int
    stage_key: str
    stage_name: str
    project_name: str
    task: str
    references: str = ""
    constraints: str = ""
    notes: str = ""
    agent_name: str
    agent_role: str
    system_prompt: str
    provider_name: str
    model_name: str
    prior_artifacts: list[dict[str, Any]] = Field(default_factory=list)


class ProviderResponse(BaseModel):
    summary: str
    raw_text: str
    artifacts: list[ArtifactPayload] = Field(default_factory=list)
    metadata: dict[str, Any] = Field(default_factory=dict)


class BaseProvider(ABC):
    name: str

    @abstractmethod
    def generate(self, request: ProviderRequest, runtime_settings: Any) -> ProviderResponse:
        raise NotImplementedError
