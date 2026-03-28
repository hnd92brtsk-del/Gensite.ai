from app.services.providers.stub_provider import StubProvider


class OpenAIProvider(StubProvider):
    def __init__(self) -> None:
        super().__init__("OpenAIProvider")
