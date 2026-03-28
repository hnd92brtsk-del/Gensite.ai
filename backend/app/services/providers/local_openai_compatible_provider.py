from app.services.providers.stub_provider import StubProvider


class LocalOpenAICompatibleProvider(StubProvider):
    def __init__(self) -> None:
        super().__init__("LocalOpenAICompatibleProvider")
