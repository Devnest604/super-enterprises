from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# backend/.env, found regardless of the directory uvicorn/pytest is started from.
ENV_FILE = Path(__file__).resolve().parent.parent / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ENV_FILE, extra="ignore")

    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_db: str = "super_enterprises"
    frontend_origins: str = "http://localhost:3000"
    currency: str = "INR"

    # Auth
    jwt_secret: str = ""
    access_ttl_minutes: int = 15
    refresh_ttl_days: int = 30
    cookie_secure: bool = False
    site_url: str = "http://localhost:3000"
    # The interactive API pages (/docs, /redoc, /openapi.json). Turn off in production.
    api_docs: bool = True

    # Email — with no SMTP host, emails are logged instead of sent.
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = "Super Enterprises <no-reply@example.com>"
    # The agency's inbox for new booking requests, cancellations and enquiries.
    # Empty = no staff alerts.
    notify_email: str = ""

    @property
    def origins(self) -> list[str]:
        return [o.strip() for o in self.frontend_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    s = Settings()
    if len(s.jwt_secret) < 32:
        raise RuntimeError("JWT_SECRET must be set in backend/.env (at least 32 characters).")
    return s
