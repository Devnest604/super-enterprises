from datetime import datetime, timezone
from typing import Annotated, Literal

from beanie import Document, Indexed
from pydantic import EmailStr, Field


class User(Document):
    name: str
    email: Annotated[EmailStr, Indexed(unique=True)]  # always stored lower-case
    phone: str
    password_hash: str
    role: Literal["user", "staff", "admin"] = "user"  # staff = employee dashboard
    is_verified: bool = False
    # Bumped on password reset/change: every token issued before is rejected.
    token_version: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    class Settings:
        name = "users"
