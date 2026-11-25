from pydantic import BaseModel, Field, field_validator, model_validator


class CurrencyIn(BaseModel):
    """One row of the rate board as an admin edits it. Rates are rupees per unit."""

    code: str = Field(pattern=r"^[A-Za-z]{3}$")
    name: str = Field(min_length=2, max_length=60)
    country: str = Field(default="", max_length=60)
    symbol: str = Field(default="", max_length=6)
    buy: float = Field(gt=0, le=1_000_000)
    sell: float = Field(gt=0, le=1_000_000)
    active: bool = True

    @field_validator("code")
    @classmethod
    def upper(cls, v: str) -> str:
        v = v.upper()
        if v == "INR":
            raise ValueError("Rates are in rupees, so INR cannot be a row")
        return v

    @field_validator("name", "country", "symbol")
    @classmethod
    def strip(cls, v: str) -> str:
        return v.strip()

    @model_validator(mode="after")
    def spread(self):
        if self.buy > self.sell:
            raise ValueError(f"{self.code}: the buying rate cannot be higher than the selling rate")
        return self


class CurrencyBoardIn(BaseModel):
    """The whole board, in display order. Rows left out are removed."""

    currencies: list[CurrencyIn] = Field(max_length=30)

    @model_validator(mode="after")
    def unique_codes(self):
        codes = [c.code for c in self.currencies]
        dupes = sorted({c for c in codes if codes.count(c) > 1})
        if dupes:
            raise ValueError(f"Each currency can appear once: {', '.join(dupes)}")
        return self
