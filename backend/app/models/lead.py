from datetime import datetime, timezone
from typing import Annotated, Literal

from beanie import Document, Indexed
from pydantic import EmailStr, Field

from app.models.followup import FollowUp

LeadType = Literal["contact", "callback", "service_enquiry", "trip_request"]


class Lead(Document):
    """Every no-login enquiry: contact form, callback request, service enquiry, custom trip request."""

    type: Annotated[LeadType, Indexed()]
    name: str
    phone: str
    email: EmailStr | None = None
    preferred_time: str | None = None
    preferred_contact: str | None = None
    subject: str | None = None
    message: str | None = None
    service_slug: str | None = None
    package_slug: str | None = None
    details: dict[str, str] = {}
    follow: FollowUp = Field(default_factory=FollowUp)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    class Settings:
        name = "leads"
        indexes = ["follow.status", "follow.assigned_id", "follow.due_at"]
