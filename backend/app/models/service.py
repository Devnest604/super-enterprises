from typing import Annotated, Literal

from beanie import Document, Indexed
from pydantic import BaseModel


class EnquiryField(BaseModel):
    """An extra field on a service enquiry form, beyond name/phone/email/message."""

    name: str
    label: str
    type: Literal["text", "date", "number", "select"] = "text"
    required: bool = False
    options: list[str] = []


class Service(Document):
    slug: Annotated[str, Indexed(unique=True)]
    title: str
    icon: str  # lucide-react icon name, e.g. "Plane"
    summary: str
    body: list[str] = []  # paragraphs
    documents_required: list[str] = []
    process_steps: list[str] = []
    enquiry_fields: list[EnquiryField] = []
    order: int = 0

    class Settings:
        name = "services"
