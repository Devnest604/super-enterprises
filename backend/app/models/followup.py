"""Follow-up tracking shared by enquiries (leads) and booking requests, and the
team notepad. Staff and admins work cases from the dashboard; every note and
the final close record who did it."""

from datetime import date, datetime, timezone
from typing import Annotated, Literal

from beanie import Document, Indexed, PydanticObjectId
from pydantic import BaseModel, Field


def _now() -> datetime:
    return datetime.now(timezone.utc)


CaseStatus = Literal["pending", "in_progress", "closed"]
# How a note was made or a case was closed. "Other" carries free text.
CHANNELS = ("Phone call", "WhatsApp", "Email", "Office visit", "Other")


class CaseNote(BaseModel):
    at: datetime = Field(default_factory=_now)
    by_id: PydanticObjectId | None = None
    by_name: str
    text: str
    channel: str = ""
    system: bool = False  # written by the app (e.g. "Taken by Ravi"), not typed by a person


class FollowUp(BaseModel):
    """The follow-up state of one enquiry or booking request."""

    status: CaseStatus = "pending"
    assigned_id: PydanticObjectId | None = None
    assigned_name: str | None = None
    assigned_at: datetime | None = None
    first_contact_at: datetime | None = None  # first note a person added
    due_at: datetime | None = None  # "call back on"
    notes: list[CaseNote] = []
    closed_by_id: PydanticObjectId | None = None
    closed_by_name: str | None = None
    closed_at: datetime | None = None
    closed_via: str | None = None  # one of CHANNELS, or the text written for "Other"


class TeamNote(Document):
    """The admin notepad. `shared` notes also appear on every employee's notice board."""

    owner_id: Annotated[PydanticObjectId, Indexed()]
    owner_name: str
    title: str = ""
    body: str = ""
    color: Literal["white", "blue", "green", "yellow", "red"] = "white"
    pinned: bool = False
    shared: bool = False
    remind_on: date | None = None
    created_at: datetime = Field(default_factory=_now)
    updated_at: datetime = Field(default_factory=_now)

    class Settings:
        name = "team_notes"
