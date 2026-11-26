from fastapi import APIRouter, BackgroundTasks, HTTPException, Request

from app.config import get_settings
from app.limiter import limiter
from app.models import Lead, Service
from app.schemas.lead import TRIP_TYPES, CallbackIn, ContactIn, LeadOut, ServiceEnquiryIn, TripRequestIn
from app.services.email import lead_alert_email, send_email

router = APIRouter(prefix="/leads", tags=["leads"])

RATE = "5/minute"


def _reject_bots(body) -> None:
    if body.website:
        raise HTTPException(400, "Invalid submission")


async def _save(lead: Lead, tasks: BackgroundTasks) -> LeadOut:
    await lead.insert()
    if to := get_settings().notify_email:
        tasks.add_task(send_email, to, *lead_alert_email(lead))
    return LeadOut(id=str(lead.id), status=lead.follow.status)


@router.post("/callback", status_code=201, response_model=LeadOut)
@limiter.limit(RATE)
async def request_callback(request: Request, body: CallbackIn, tasks: BackgroundTasks):
    _reject_bots(body)
    return await _save(Lead(type="callback", **body.model_dump()), tasks)


@router.post("/contact", status_code=201, response_model=LeadOut)
@limiter.limit(RATE)
async def contact(request: Request, body: ContactIn, tasks: BackgroundTasks):
    _reject_bots(body)
    return await _save(Lead(type="contact", **body.model_dump()), tasks)


@router.post("/service-enquiry", status_code=201, response_model=LeadOut)
@limiter.limit(RATE)
async def service_enquiry(request: Request, body: ServiceEnquiryIn, tasks: BackgroundTasks):
    _reject_bots(body)
    svc = await Service.find_one({"slug": body.service_slug})
    if not svc:
        raise HTTPException(404, "Service not found")
    missing = [f.label for f in svc.enquiry_fields if f.required and not body.details.get(f.name)]
    if missing:
        raise HTTPException(422, f"Missing required fields: {', '.join(missing)}")
    # Keep only the fields this service defines, so arbitrary keys are not stored.
    allowed = {f.name for f in svc.enquiry_fields}
    details = {k: v[:500] for k, v in body.details.items() if k in allowed}
    return await _save(
        Lead(type="service_enquiry", **body.model_dump(exclude={"details"}), details=details), tasks
    )


@router.post("/trip-request", status_code=201, response_model=LeadOut)
@limiter.limit(RATE)
async def trip_request(request: Request, body: TripRequestIn, tasks: BackgroundTasks):
    _reject_bots(body)
    lead = Lead(
        type="trip_request",
        name=body.name,
        phone=body.phone,
        email=body.email,
        preferred_contact=body.preferred_contact,
        subject=f"{TRIP_TYPES[body.trip_type]}: {body.destinations.strip()}"[:120],
        message=(body.message or "").strip() or None,
        details=body.details(),
    )
    return await _save(lead, tasks)
