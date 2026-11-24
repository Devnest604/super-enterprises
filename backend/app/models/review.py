from datetime import date, datetime, timezone
from typing import Annotated, Literal

from beanie import Document, Indexed, PydanticObjectId
from pydantic import Field

ReviewStatus = Literal["pending", "approved", "hidden"]


class Review(Document):
    """A traveller's review of a package. Only possible for one of their own
    confirmed bookings once the trip has ended, one per booking. Nothing is
    public until an admin approves it."""

    booking_id: Annotated[PydanticObjectId, Indexed(unique=True)]
    user_id: Annotated[PydanticObjectId, Indexed()]
    package_id: Annotated[PydanticObjectId, Indexed()]
    package_slug: str
    package_title: str
    author_name: str  # shown publicly as "Asha R."
    rating: int
    title: str | None = None
    comment: str
    travelled_on: date  # the trip's start date, shown as "Travelled Mar 2026"
    status: Annotated[ReviewStatus, Indexed()] = "pending"
    # An approved review an admin picked for the home page testimonials.
    featured: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    reviewed_at: datetime | None = None

    class Settings:
        name = "reviews"
