"""Application settings loaded from environment variables."""
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # App
    app_name: str = "Tuyển Sinh Game Show"
    debug: bool = True

    # Database
    database_url: str = "sqlite+aiosqlite:///./tuyensinh.db"

    # CORS - comma separated
    cors_origins: str = "http://localhost:5173,http://localhost:3000"

    # Security
    secret_key: str = "change-me-in-production"
    access_token_expire_minutes: int = 1440

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
