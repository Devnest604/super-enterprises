from datetime import datetime, timezone
from typing import Annotated, Literal

from beanie import Document, Indexed
from pydantic import BaseModel, Field

Category = Literal["umrah-hajj", "india", "international"]


Meal = Literal["breakfast", "lunch", "dinner"]
# What the price covers, shown as icons at the top of the package page.
Service = Literal["flights", "hotel", "visa", "transfers", "sightseeing", "meals", "guide", "insurance"]


class ItineraryDay(BaseModel):
    day: int
    title: str
    description: str = ""
    city: str = ""  # where the day is spent
    activities: list[str] = []  # the day's plan, in order
    meals: list[Meal] = []  # meals included that day
    stay: str = ""  # where the night is spent, e.g. "Hotel in Bangkok"


class Stay(BaseModel):
    """One leg of the route: Bangkok (2N) → Phuket (3N)."""

    city: str
    nights: int = Field(ge=0, le=60)


class Hotel(BaseModel):
    city: str
    name: str  # a named hotel, or a category such as "3★ city-centre hotel"
    stars: int | None = Field(default=None, ge=1, le=7)
    nights: int | None = Field(default=None, ge=0, le=60)
    room: str = ""


class PriceOption(BaseModel):
    """An extra line in the price table, e.g. "Single room supplement" or "Child with bed"."""

    label: str
    price: int = Field(ge=0, le=10_000_000)


class PolicyRow(BaseModel):
    when: str  # e.g. "30 or more days before departure"
    charge: str  # e.g. "10% of the package cost"


class TravelInfo(BaseModel):
    """What a traveller should know about the destination before leaving home."""

    best_time: str = ""
    weather: str = ""
    visa: str = ""
    currency: str = ""
    language: str = ""
    time_zone: str = ""
    power: str = ""
    getting_around: str = ""
    documents: list[str] = []
    packing: list[str] = []
    etiquette: list[str] = []
    health_safety: list[str] = []


class FAQ(BaseModel):
    question: str
    answer: str


class Package(Document):
    title: str
    slug: Annotated[str, Indexed(unique=True)]
    category: Annotated[Category, Indexed()]
    destination: str
    cities: list[str] = []
    travel_styles: list[str] = []
    duration_days: int
    duration_nights: int
    # `price` is the final per-adult price shown to customers; `original_price`
    # is the optional struck-through price. Filters and sorting use `price`.
    price: int
    original_price: int | None = None
    images: list[str] = []
    summary: str = ""
    highlights: list[str] = []
    itinerary: list[ItineraryDay] = []
    inclusions: list[str] = []
    exclusions: list[str] = []
    know_before_you_go: list[str] = []
    faqs: list[FAQ] = []
    max_group_size: int | None = None
    # Richer details (all optional, all editable in the admin package editor).
    stays: list[Stay] = []
    services: list[Service] = []
    hotels: list[Hotel] = []
    price_options: list[PriceOption] = []
    min_travellers: int | None = None
    cancellation_policy: list[PolicyRow] = []
    payment_policy: list[PolicyRow] = []
    terms: list[str] = []
    travel_info: TravelInfo = TravelInfo()
    featured: bool = False
    status: Literal["active", "draft", "archived"] = "active"
    rating_avg: float = 0
    rating_count: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    class Settings:
        name = "packages"
