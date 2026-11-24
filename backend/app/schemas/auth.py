import re
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.schemas.lead import PHONE_RE


def _password(v: str) -> str:
    if len(v) < 8 or not re.search(r"[A-Za-z]", v) or not re.search(r"\d", v):
        raise ValueError("Use at least 8 characters, including a letter and a number")
    return v


def _phone(v: str) -> str:
    v = v.strip()
    if not PHONE_RE.match(v):
        raise ValueError("Enter a valid phone number")
    return v


class SignupIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    phone: str
    password: str = Field(max_length=128)

    _pw = field_validator("password")(classmethod(lambda cls, v: _password(v)))
    _ph = field_validator("phone")(classmethod(lambda cls, v: _phone(v)))
    _em = field_validator("email")(classmethod(lambda cls, v: v.lower()))


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(max_length=128)


class TokenIn(BaseModel):
    token: str = Field(max_length=2000)


class ForgotIn(BaseModel):
    email: EmailStr


class ResetIn(BaseModel):
    token: str = Field(max_length=2000)
    password: str = Field(max_length=128)

    _pw = field_validator("password")(classmethod(lambda cls, v: _password(v)))


class ProfileIn(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=80)
    phone: str | None = None

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v):
        return None if v is None else _phone(v)


class ChangePasswordIn(BaseModel):
    current_password: str = Field(max_length=128)
    new_password: str = Field(max_length=128)

    _pw = field_validator("new_password")(classmethod(lambda cls, v: _password(v)))


class UserOut(BaseModel):
    id: str
    name: str
    email: str
    phone: str
    role: str
    is_verified: bool
    created_at: datetime

    @classmethod
    def of(cls, u) -> "UserOut":
        return cls(id=str(u.id), name=u.name, email=u.email, phone=u.phone, role=u.role, is_verified=u.is_verified, created_at=u.created_at)
