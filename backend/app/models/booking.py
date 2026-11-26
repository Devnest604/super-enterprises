from datetime import date, datetime, timezone
from typing import Annotated, Literal

from beanie import Document, Indexed, PydanticObjectId
from pydantic import BaseModel, EmailStr, Field

from app.models.followup import FollowUp

BookingStatus = Literal["pending", "confirmed", "cancelled", "declined"]
# A request still holds the traveller's dates while it is in one of these states.
ACTIVE_STATUSES = ("pending", "confirmed")


class PackageSnapshot(BaseModel):
    """The package as it was when the request was made, so later edits or
    archiving do not change what the traveller asked for."""

    slug: str
    title: str
    image: str | None = None
    duration_days: int
    duration_nights: int
    price: int


class Booking(Document):
    """A booking *request*: the agency confirms availability and the final
    price by phone/email. No payment is taken online."""

    ref: Annotated[str, Indexed(unique=True)]  # short code a traveller can quote on the phone
    user_id: Annotated[PydanticObjectId, Indexed()]
    package_id: PydanticObjectId
    package: PackageSnapshot
    # Contact details copied from the profile at request time.
    name: str
    email: EmailStr
    phone: str
    start_date: date
    adults: int
    children: int = 0
    special_requests: str | None = None
    currency: str
    estimated_total: int  # package price × adults; children are quoted by the agency
    status: Annotated[BookingStatus, Indexed()] = "pending"
    admin_note: str | None = None
    follow: FollowUp = Field(default_factory=FollowUp)  # the team's follow-up with the customer
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    class Settings:
        name = "bookings"
        indexes = ["follow.status", "follow.assigned_id", "follow.due_at"]
