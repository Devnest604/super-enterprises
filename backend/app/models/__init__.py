from app.models.booking import Booking
from app.models.lead import Lead
from app.models.package import Package
from app.models.review import Review
from app.models.service import Service
from app.models.user import User

DOCUMENT_MODELS = [Package, Service, Lead, User, Booking, Review]

__all__ = ["DOCUMENT_MODELS", "Booking", "Lead", "Package", "Review", "Service", "User"]
