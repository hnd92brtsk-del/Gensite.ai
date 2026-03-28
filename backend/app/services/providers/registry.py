from app.services.providers.anthropic_provider import AnthropicProvider
from app.services.providers.base import BaseProvider
from app.services.providers.gemini_provider import GeminiProvider
from app.services.providers.local_openai_compatible_provider import LocalOpenAICompatibleProvider
from app.services.providers.mock_provider import MockProvider
from app.services.providers.openai_provider import OpenAIProvider


class ProviderRegistry:
    def __init__(self) -> None:
        self._providers: dict[str, BaseProvider] = {
            "MockProvider": MockProvider(),
            "OpenAIProvider": OpenAIProvider(),
            "AnthropicProvider": AnthropicProvider(),
            "GeminiProvider": GeminiProvider(),
            "LocalOpenAICompatibleProvider": LocalOpenAICompatibleProvider(),
        }

    def get(self, provider_name: str) -> BaseProvider:
        return self._providers.get(provider_name, self._providers["MockProvider"])
