import re
from datetime import date, datetime, timedelta, timezone

from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator

IST = timezone(timedelta(hours=5, minutes=30))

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


TRIP_TYPES = {"custom": "Custom trip", "group": "Group trip", "business": "Business trip"}


class TripRequestIn(_LeadBase):
    """A tailor-made, group or business trip enquiry from the Plan my trip page."""

    trip_type: str = Field(pattern="^(custom|group|business)$")
    destinations: str = Field(min_length=2, max_length=200)
    departure_city: str = Field(default="", max_length=80)
    start_date: date | None = None
    flexible_dates: bool = False
    nights: int | None = Field(default=None, ge=1, le=90)
    adults: int = Field(default=2, ge=1, le=500)
    children: int = Field(default=0, ge=0, le=200)
    budget: str = Field(default="", max_length=40)
    hotel: str = Field(default="", max_length=40)
    needs: list[str] = Field(default=[], max_length=12)
    interests: list[str] = Field(default=[], max_length=12)
    group_kind: str = Field(default="", max_length=60)
    company: str = Field(default="", max_length=120)
    preferred_contact: str | None = Field(default=None, max_length=20)
    message: str | None = Field(default=None, max_length=3000)

    @field_validator("needs", "interests")
    @classmethod
    def short_items(cls, v: list[str]) -> list[str]:
        return [s.strip()[:40] for s in v if s and s.strip()]

    @model_validator(mode="after")
    def check(self):
        if self.trip_type == "business" and not self.company.strip():
            raise ValueError("Add the company name for a business trip")
        if self.trip_type == "group" and self.adults + self.children < 6:
            raise ValueError("Group trips are for 6 or more travellers; choose Custom trip for smaller parties")
        if self.start_date:
            today = datetime.now(IST).date()
            if not today < self.start_date <= today + timedelta(days=730):
                raise ValueError("Choose a start date from tomorrow up to two years ahead")
        return self

    def details(self) -> dict[str, str]:
        """The trip as readable rows for the enquiries inbox and the alert email."""
        rows = {
            "trip_type": TRIP_TYPES[self.trip_type],
            "company": self.company.strip(),
            "group_kind": self.group_kind.strip(),
            "destinations": self.destinations.strip(),
            "departing_from": self.departure_city.strip(),
            "start_date": (self.start_date.strftime("%d %b %Y") if self.start_date else "")
            + (" (flexible)" if self.flexible_dates else ""),
            "nights": str(self.nights or ""),
            "travellers": f"{self.adults} adult{'s' * (self.adults != 1)}"
            + (f", {self.children} child{'ren' * (self.children != 1)}" if self.children else ""),
            "budget_per_person": self.budget.strip(),
            "hotel": self.hotel.strip(),
            "needs": ", ".join(self.needs),
            "interests": ", ".join(self.interests),
        }
        return {k: v.strip() for k, v in rows.items() if v and v.strip()}
