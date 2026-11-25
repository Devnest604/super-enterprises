from datetime import datetime, timezone
from typing import Annotated

from beanie import Document, Indexed
from pydantic import Field


def _now() -> datetime:
    return datetime.now(timezone.utc)


class Currency(Document):
    """One row of the agency's foreign-exchange board, in rupees per unit.

    `buy` is what the agency pays for one unit (a customer selling currency
    back), `sell` what a customer pays for one unit. Admins set both.
    """

    code: Annotated[str, Indexed(unique=True)]  # ISO 4217, e.g. "USD"
    name: str  # "US Dollar"
    country: str = ""  # "United States"
    symbol: str = ""  # "$"
    buy: float
    sell: float
    active: bool = True
    order: int = 0
    updated_at: datetime = Field(default_factory=_now)

    class Settings:
        name = "currencies"
