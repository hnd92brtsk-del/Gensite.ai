from app.services.providers.stub_provider import StubProvider


class GeminiProvider(StubProvider):
    def __init__(self) -> None:
        super().__init__("GeminiProvider")
