import re

from pydantic import BaseModel, EmailStr, Field, field_validator

PHONE_RE = re.compile(r"^\+?[0-9 ()-]{7,20}$")


class _LeadBase(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    phone: str
    email: EmailStr | None = None
    # Honeypot: the field is hidden from real users, so any value means a bot.
    website: str | None = Field(default=None, exclude=True)

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        v = v.strip()
        if not PHONE_RE.match(v):
            raise ValueError("Enter a valid phone number")
        return v


class CallbackIn(_LeadBase):
    preferred_time: str | None = Field(default=None, max_length=40)
    package_slug: str | None = None


class ContactIn(_LeadBase):
    email: EmailStr
    subject: str = Field(min_length=2, max_length=120)
    message: str = Field(min_length=10, max_length=3000)
    preferred_contact: str | None = Field(default=None, max_length=20)


class ServiceEnquiryIn(_LeadBase):
    service_slug: str
    message: str | None = Field(default=None, max_length=3000)
    details: dict[str, str] = {}


class LeadOut(BaseModel):
    id: str
    status: str
