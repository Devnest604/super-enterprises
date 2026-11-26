from app.models.booking import Booking
from app.models.content import Article, OfferBanner
from app.models.followup import TeamNote
from app.models.currency import Currency
from app.models.lead import Lead
from app.models.package import Package
from app.models.review import Review
from app.models.service import Service
from app.models.user import User

DOCUMENT_MODELS = [Package, Service, Lead, User, Booking, Review, Currency, OfferBanner, Article, TeamNote]

__all__ = ["DOCUMENT_MODELS", "Article", "Booking", "Currency", "OfferBanner", "Lead", "Package", "Review", "Service", "TeamNote", "User"]
