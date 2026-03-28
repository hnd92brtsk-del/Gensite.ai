from functools import lru_cache
from pathlib import Path

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


REPO_ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(".env", "backend/.env"),
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    app_name: str = "AI Orchestrator API"
    api_prefix: str = "/api"
    frontend_origin: str = "http://localhost:5173"
    data_dir: Path = Field(default_factory=lambda: REPO_ROOT / "data")
    database_url: str | None = None
    artifact_root: Path | None = None
    default_output_folder: Path | None = None
    mock_mode: bool = True
    openai_api_key: str = ""
    anthropic_api_key: str = ""
    gemini_api_key: str = ""
    local_openai_base_url: str = "http://localhost:11434/v1"

    @model_validator(mode="after")
    def set_computed_defaults(self) -> "Settings":
        self.data_dir.mkdir(parents=True, exist_ok=True)
        if self.database_url is None:
            self.database_url = f"sqlite:///{(self.data_dir / 'app.db').as_posix()}"
        if self.artifact_root is None:
            self.artifact_root = self.data_dir / "artifacts"
        if self.default_output_folder is None:
            self.default_output_folder = self.data_dir / "output"
        self.artifact_root.mkdir(parents=True, exist_ok=True)
        self.default_output_folder.mkdir(parents=True, exist_ok=True)
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
