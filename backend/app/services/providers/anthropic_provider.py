from app.services.providers.stub_provider import StubProvider


class AnthropicProvider(StubProvider):
    def __init__(self) -> None:
        super().__init__("AnthropicProvider")
