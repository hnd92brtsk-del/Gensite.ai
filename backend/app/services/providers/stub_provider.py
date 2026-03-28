from textwrap import dedent

from app.services.providers.base import ArtifactPayload, BaseProvider, ProviderRequest, ProviderResponse


class StubProvider(BaseProvider):
    provider_label = "Provider"

    def __init__(self, provider_name: str) -> None:
        self.name = provider_name

    def generate(self, request: ProviderRequest, runtime_settings: object) -> ProviderResponse:
        content = dedent(
            f"""
            # {self.name} Safe Stub Response

            Real API wiring is not configured for `{self.name}` yet, so the stage completed with a safe local stub.

            - Stage: {request.stage_name}
            - Agent: {request.agent_name}
            - Requested model: {request.model_name}
            - Task: {request.task}
            """
        ).strip()
        return ProviderResponse(
            summary=f"{self.name} returned a safe stub response because live provider integration is not configured.",
            raw_text=content,
            artifacts=[
                ArtifactPayload(
                    kind="report",
                    title=f"{request.stage_name} ({self.name} stub)",
                    file_name=f"{request.stage_key}-{self.name.lower()}-stub.md",
                    content=content,
                )
            ],
            metadata={"provider": self.name, "mode": "stub"},
        )
