from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime configuration, populated from environment variables.

    Content shown on the portfolio comes from Supabase. This API keeps an
    in-memory store for its own tests and accepts dev bearer tokens.
    """

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Comma-separated list of emails allowed to use the admin API.
    admin_allowed_emails: str = "admin@example.com"

    # Signed URL lifetime for media uploads, in seconds.
    upload_url_ttl_seconds: int = 900

    # CORS: comma-separated list of allowed origins for the browser clients.
    cors_origins: str = "http://127.0.0.1:5173,http://localhost:5173,https://mematcha.github.io"

    @property
    def allowed_emails(self) -> set[str]:
        return {e.strip().lower() for e in self.admin_allowed_emails.split(",") if e.strip()}

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
