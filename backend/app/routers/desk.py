"""The employee dashboard API (staff and admins): overview, enquiries and
callbacks, booking requests, follow-ups, customer history and the team notice
board. Admin-only work (website content, team, analytics) is in routers/admin.py.

Every enquiry (Lead) and booking request (Booking) carries a `follow`
(models/followup.py): who took it, notes, a "call back on" time, and who closed
it and how. Staff may confirm or decline booking requests but cannot change
prices or packages."""

import re
from datetime import date, datetime, time, timedelta, timezone
from typing import Literal

from beanie import PydanticObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query
from pydantic import BaseModel, Field, model_validator

from app.config import get_settings
from app.deps import require_staff
from app.models import Booking, Lead, Review, TeamNote, User
from app.models.followup import CHANNELS, CaseNote
from app.routers.bookings import IST, today_ist
from app.schemas.admin import AdminBookingOut, BookingUpdateIn
from app.services.email import booking_status_email, send_email

router = APIRouter(prefix="/admin", tags=["dashboard"], dependencies=[Depends(require_staff)])

PAGE_SIZE = 20
# Which status a booking may move to, from each status. Cancelled and declined are final.
TRANSITIONS = {"pending": {"confirmed", "declined", "cancelled"}, "confirmed": {"cancelled"}}
# Dashboard groups of lead types: callbacks on their own, everything else is an enquiry.
ENQUIRY_TYPES = ["contact", "service_enquiry", "trip_request"]


# ---- Helpers (also used by routers/admin.py) ----------------------------------------

def oid(value: str) -> PydanticObjectId:
    try:
        return PydanticObjectId(value)
    except (InvalidId, TypeError):
        raise HTTPException(404, "Not found") from None


def search(q: str | None, fields: list[str]) -> dict:
    if not q or not q.strip():
        return {}
    rx = {"$regex": re.escape(q.strip()), "$options": "i"}
    return {"$or": [{f: rx} for f in fields]}


def page_of(items, total: int, page: int) -> dict:
    return {"items": items, "total": total, "page": page, "page_size": PAGE_SIZE}


def lead_out(lead: Lead) -> dict:
    return {"id": str(lead.id), **lead.model_dump(exclude={"id", "revision_id"})}


def phone_regex(phone: str) -> dict | None:
    """Matches a phone number however it was typed, by its last 10 digits."""
    digits = re.sub(r"\D", "", phone)[-10:]
    if len(digits) < 7:
        return None
    return {"$regex": r"\D*".join(digits) + r"\D*$"}


def end_of_today_utc() -> datetime:
    return datetime.combine(today_ist() + timedelta(days=1), time.min, IST).astimezone(timezone.utc)


def case_filter(case: str | None, assigned: str | None, me: User) -> dict:
    filt: dict = {}
    if case == "open":
        filt["follow.status"] = {"$ne": "closed"}
    elif case in ("pending", "in_progress", "closed"):
        filt["follow.status"] = case
    if assigned == "me":
        filt["follow.assigned_id"] = me.id
    elif assigned == "unassigned":
        filt["follow.assigned_id"] = None
    elif assigned:
        filt["follow.assigned_id"] = oid(assigned)
    return filt


# ---- Overview ---------------------------------------------------------------------

async def _counts(model, base: dict) -> dict:
    out = {"pending": 0, "in_progress": 0, "closed": 0}
    cursor = await model.get_pymongo_collection().aggregate(
        [{"$match": base}, {"$group": {"_id": {"$ifNull": ["$follow.status", "pending"]}, "n": {"$sum": 1}}}]
    )
    async for row in cursor:
        out[row["_id"]] = row["n"]
    return out


def _case_row(kind: str, doc) -> dict:
    """A compact row for overview and follow-up lists."""
    f = doc.follow
    title = (
        f"{doc.ref} · {doc.package.title}"
        if kind == "bookings"
        else {"callback": "Callback request", "contact": "Contact message", "service_enquiry": "Service enquiry", "trip_request": "Trip request"}[doc.type]
    )
    return {
        "kind": kind,
        "id": str(doc.id),
        "type": getattr(doc, "type", "booking"),
        "title": title,
        "subject": getattr(doc, "subject", None) or getattr(doc, "service_slug", None),
        "name": doc.name,
        "phone": doc.phone,
        "status": f.status,
        "assigned_name": f.assigned_name,
        "due_at": f.due_at,
        "created_at": doc.created_at,
        "closed_by_name": f.closed_by_name,
        "closed_via": f.closed_via,
        "closed_at": f.closed_at,
    }


@router.get("/overview")
async def overview(mine: bool = False, me: User = Depends(require_staff)):
    """Counts of pending / in progress / closed cases, how closed cases were
    closed, follow-ups due today or overdue, and the newest unassigned cases.
    `mine` limits everything to cases assigned to the caller."""
    scope = {"follow.assigned_id": me.id} if mine else {}
    enquiries = await _counts(Lead, {**scope, "type": {"$in": ENQUIRY_TYPES}})
    callbacks = await _counts(Lead, {**scope, "type": "callback"})
    bookings = await _counts(Booking, scope)

    closed_via: dict[str, int] = {}
    for model in (Lead, Booking):
        cursor = await model.get_pymongo_collection().aggregate(
            [{"$match": {**scope, "follow.status": "closed"}}, {"$group": {"_id": "$follow.closed_via", "n": {"$sum": 1}}}]
        )
        async for row in cursor:
            key = row["_id"] or "Not recorded"
            closed_via[key] = closed_via.get(key, 0) + row["n"]

    due_filter = {**scope, "follow.status": {"$ne": "closed"}, "follow.due_at": {"$ne": None, "$lt": end_of_today_utc()}}
    due = [_case_row("leads", x) for x in await Lead.find(due_filter).sort("follow.due_at").limit(20).to_list()]
    due += [_case_row("bookings", x) for x in await Booking.find(due_filter).sort("follow.due_at").limit(20).to_list()]
    due.sort(key=lambda r: r["due_at"])

    fresh_filter = {"follow.status": "pending", "follow.assigned_id": None}
    fresh = [_case_row("leads", x) for x in await Lead.find(fresh_filter).sort("-created_at").limit(8).to_list()]
    fresh += [_case_row("bookings", x) for x in await Booking.find(fresh_filter).sort("-created_at").limit(8).to_list()]
    fresh.sort(key=lambda r: r["created_at"], reverse=True)

    return {
        "enquiries": enquiries,
        "callbacks": callbacks,
        "bookings": bookings,
        "bookings_awaiting_answer": await Booking.find({"status": "pending"}).count(),
        "reviews_pending": await Review.find({"status": "pending"}).count(),
        "closed_via": closed_via,
        "due": due[:20],
        "unassigned": fresh[:8],
        "unassigned_total": await Lead.find(fresh_filter).count() + await Booking.find(fresh_filter).count(),
    }


@router.get("/follow-ups")
async def follow_ups(scope: Literal["mine", "all"] = "mine", me: User = Depends(require_staff)):
    """Open cases with a "call back on" time, soonest first (overdue at the top)."""
    filt = {"follow.status": {"$ne": "closed"}, "follow.due_at": {"$ne": None}}
    if scope == "mine":
        filt["follow.assigned_id"] = me.id
    rows = [_case_row("leads", x) for x in await Lead.find(filt).sort("follow.due_at").limit(200).to_list()]
    rows += [_case_row("bookings", x) for x in await Booking.find(filt).sort("follow.due_at").limit(200).to_list()]
    rows.sort(key=lambda r: r["due_at"])
    return rows


@router.get("/team")
async def team():
    """Staff and admins, for the "assign to" list."""
    users = await User.find({"role": {"$in": ["staff", "admin"]}}).sort("name").to_list()
    return [{"id": str(u.id), "name": u.name, "role": u.role} for u in users]


# ---- Booking requests -------------------------------------------------------------

@router.get("/bookings")
async def list_bookings(
    status: Literal["pending", "confirmed", "cancelled", "declined"] | None = None,
    case: Literal["open", "pending", "in_progress", "closed"] | None = None,
    assigned: str | None = None,
    q: str | None = Query(None, max_length=80),
    page: int = Query(1, ge=1),
    me: User = Depends(require_staff),
):
    filt = {**search(q, ["ref", "name", "email", "phone", "package.title"]), **case_filter(case, assigned, me)}
    if status:
        filt["status"] = status
    query = Booking.find(filt)
    total = await query.count()
    rows = await query.sort("-created_at").skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).to_list()
    return page_of([AdminBookingOut.of(b) for b in rows], total, page)


@router.patch("/bookings/{booking_id}", response_model=AdminBookingOut)
async def update_booking(booking_id: str, body: BookingUpdateIn, tasks: BackgroundTasks, me: User = Depends(require_staff)):
    """Confirm, decline or cancel a request and/or set the note the customer sees.
    Staff may do this too; prices and packages are never changed here."""
    booking = await Booking.get(oid(booking_id))
    if not booking:
        raise HTTPException(404, "Booking not found")
    changed_status = body.status is not None and body.status != booking.status
    if changed_status and body.status not in TRANSITIONS.get(booking.status, set()):
        raise HTTPException(409, f"A {booking.status} booking cannot be marked {body.status}")
    if "admin_note" in body.model_fields_set:
        booking.admin_note = (body.admin_note or "").strip() or None
    if changed_status:
        booking.status = body.status
        booking.follow.notes.append(CaseNote(by_id=me.id, by_name=me.name, text=f"Marked the request {body.status}.", system=True))
    booking.updated_at = datetime.now(timezone.utc)
    await booking.save()
    if changed_status:
        url = f"{get_settings().site_url}/account/bookings"
        tasks.add_task(send_email, booking.email, *booking_status_email(booking, url))
    return AdminBookingOut.of(booking)


# ---- Enquiries and callbacks ------------------------------------------------------

@router.get("/leads")
async def list_leads(
    type: Literal["contact", "callback", "service_enquiry", "trip_request"] | None = None,
    group: Literal["enquiries", "callbacks"] | None = None,
    case: Literal["open", "pending", "in_progress", "closed"] | None = None,
    assigned: str | None = None,
    q: str | None = Query(None, max_length=80),
    page: int = Query(1, ge=1),
    me: User = Depends(require_staff),
):
    filt = {**search(q, ["name", "phone", "email", "message", "subject"]), **case_filter(case, assigned, me)}
    if type:
        filt["type"] = type
    elif group == "callbacks":
        filt["type"] = "callback"
    elif group == "enquiries":
        filt["type"] = {"$in": ENQUIRY_TYPES}
    query = Lead.find(filt)
    total = await query.count()
    rows = await query.sort("-created_at").skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).to_list()
    return page_of([lead_out(lead) for lead in rows], total, page)


# ---- Follow-up actions (enquiries and bookings alike) --------------------------------

CaseKind = Literal["leads", "bookings"]


class NoteIn(BaseModel):
    text: str = Field(min_length=1, max_length=2000)
    channel: str = Field(default="", max_length=40)
    due_at: datetime | None = None  # optional new "call back on"


class DueIn(BaseModel):
    due_at: datetime | None


class AssignIn(BaseModel):
    user_id: str | None


class CloseIn(BaseModel):
    via: str = Field(pattern="^(" + "|".join(CHANNELS) + ")$")
    other: str = Field(default="", max_length=80)
    note: str = Field(default="", max_length=2000)

    @model_validator(mode="after")
    def other_text(self):
        if self.via == "Other" and not self.other.strip():
            raise ValueError('Write how it was closed, for example "Closed in the WhatsApp group"')
        return self


async def _load(kind: CaseKind, case_id: str):
    model = Lead if kind == "leads" else Booking
    doc = await model.get(oid(case_id))
    if not doc:
        raise HTTPException(404, "Not found")
    return doc


def _out(kind: CaseKind, doc):
    return lead_out(doc) if kind == "leads" else AdminBookingOut.of(doc)


def _log(doc, me: User, text: str) -> None:
    doc.follow.notes.append(CaseNote(by_id=me.id, by_name=me.name, text=text, system=True))


def _assign(doc, user: User | None, me: User) -> None:
    f = doc.follow
    f.assigned_id, f.assigned_name = (user.id, user.name) if user else (None, None)
    f.assigned_at = datetime.now(timezone.utc) if user else None
    if user and f.status == "pending":
        f.status = "in_progress"
    if user is None:
        _log(doc, me, "Unassigned.")
    elif user.id == me.id:
        _log(doc, me, f"Taken by {me.name}.")
    else:
        _log(doc, me, f"Assigned to {user.name} by {me.name}.")


@router.post("/cases/{kind}/{case_id}/take")
async def take_case(kind: CaseKind, case_id: str, me: User = Depends(require_staff)):
    doc = await _load(kind, case_id)
    if doc.follow.status == "closed":
        raise HTTPException(409, "This case is closed. Reopen it first.")
    if doc.follow.assigned_id and doc.follow.assigned_id != me.id and me.role != "admin":
        raise HTTPException(409, f"{doc.follow.assigned_name} is already handling this. Ask an admin to reassign it.")
    _assign(doc, me, me)
    await doc.save()
    return _out(kind, doc)


@router.post("/cases/{kind}/{case_id}/assign")
async def assign_case(kind: CaseKind, case_id: str, body: AssignIn, me: User = Depends(require_staff)):
    if me.role != "admin":
        raise HTTPException(403, "Only an admin can reassign a case")
    doc = await _load(kind, case_id)
    user = None
    if body.user_id:
        user = await User.get(oid(body.user_id))
        if not user or user.role not in ("staff", "admin"):
            raise HTTPException(422, "Choose a member of the team")
    _assign(doc, user, me)
    await doc.save()
    return _out(kind, doc)


@router.post("/cases/{kind}/{case_id}/notes")
async def add_note(kind: CaseKind, case_id: str, body: NoteIn, me: User = Depends(require_staff)):
    """Record a call, message or visit. The first note also takes an unassigned case."""
    doc = await _load(kind, case_id)
    f = doc.follow
    if f.status == "closed":
        raise HTTPException(409, "This case is closed. Reopen it to add notes.")
    if f.assigned_id is None:
        _assign(doc, me, me)
    now = datetime.now(timezone.utc)
    f.notes.append(CaseNote(by_id=me.id, by_name=me.name, text=body.text.strip(), channel=body.channel.strip()))
    f.first_contact_at = f.first_contact_at or now
    f.status = "in_progress"
    if "due_at" in body.model_fields_set:
        f.due_at = body.due_at
    await doc.save()
    return _out(kind, doc)


@router.put("/cases/{kind}/{case_id}/due")
async def set_due(kind: CaseKind, case_id: str, body: DueIn, me: User = Depends(require_staff)):
    doc = await _load(kind, case_id)
    doc.follow.due_at = body.due_at
    _log(doc, me, f"Call back set for {body.due_at.astimezone(IST).strftime('%d %b, %I:%M %p')}." if body.due_at else "Call-back time removed.")
    await doc.save()
    return _out(kind, doc)


@router.post("/cases/{kind}/{case_id}/close")
async def close_case(kind: CaseKind, case_id: str, body: CloseIn, me: User = Depends(require_staff)):
    """Close the follow-up, recording who closed it and how (phone, WhatsApp, …)."""
    doc = await _load(kind, case_id)
    f = doc.follow
    if f.status == "closed":
        raise HTTPException(409, "This case is already closed")
    via = body.other.strip() if body.via == "Other" else body.via
    now = datetime.now(timezone.utc)
    if body.note.strip():
        f.notes.append(CaseNote(by_id=me.id, by_name=me.name, text=body.note.strip(), channel=via))
        f.first_contact_at = f.first_contact_at or now
    if f.assigned_id is None:
        f.assigned_id, f.assigned_name, f.assigned_at = me.id, me.name, now
    f.status, f.closed_by_id, f.closed_by_name, f.closed_at, f.closed_via, f.due_at = "closed", me.id, me.name, now, via, None
    _log(doc, me, f"Closed by {me.name} ({via}).")
    await doc.save()
    return _out(kind, doc)


@router.post("/cases/{kind}/{case_id}/reopen")
async def reopen_case(kind: CaseKind, case_id: str, me: User = Depends(require_staff)):
    doc = await _load(kind, case_id)
    f = doc.follow
    if f.status != "closed":
        raise HTTPException(409, "This case is not closed")
    if me.role != "admin" and f.closed_by_id != me.id:
        raise HTTPException(403, "Only an admin or the person who closed it can reopen it")
    f.status = "in_progress"
    f.closed_by_id = f.closed_by_name = f.closed_at = f.closed_via = None
    _log(doc, me, f"Reopened by {me.name}.")
    await doc.save()
    return _out(kind, doc)


# ---- Customer history ---------------------------------------------------------------

@router.get("/customers")
async def find_customers(q: str = Query(min_length=2, max_length=80)):
    """People matching a name, phone or email across enquiries, bookings and accounts,
    one row per phone number."""
    people: dict[str, dict] = {}

    def add(name, phone, email, when, kind):
        key = re.sub(r"\D", "", phone or "")[-10:] or (email or name).lower()
        p = people.setdefault(key, {"key": key, "name": name, "phone": phone, "email": email, "enquiries": 0, "bookings": 0, "account": False, "last": when})
        p["email"] = p["email"] or email
        if when and (p["last"] is None or when > p["last"]):
            p["last"], p["name"] = when, name
        if kind == "lead":
            p["enquiries"] += 1
        elif kind == "booking":
            p["bookings"] += 1
        else:
            p["account"] = True

    phone = phone_regex(q)
    for lead in await Lead.find({"$or": [{"phone": phone}]} if phone else search(q, ["name", "email"])).limit(100).to_list():
        add(lead.name, lead.phone, lead.email, lead.created_at, "lead")
    for b in await Booking.find({"phone": phone} if phone else search(q, ["name", "email", "ref"])).limit(100).to_list():
        add(b.name, b.phone, b.email, b.created_at, "booking")
    for u in await User.find({"phone": phone} if phone else search(q, ["name", "email"])).limit(50).to_list():
        add(u.name, u.phone, u.email, u.created_at, "account")
    return sorted(people.values(), key=lambda p: p["last"] or datetime.min.replace(tzinfo=timezone.utc), reverse=True)[:30]


@router.get("/customers/{phone}")
async def customer_history(phone: str):
    """Everything on record for one phone number, newest first."""
    rx = phone_regex(phone)
    if not rx:
        raise HTTPException(422, "Give at least 7 digits of the phone number")
    leads = await Lead.find({"phone": rx}).sort("-created_at").to_list()
    bookings = await Booking.find({"phone": rx}).sort("-created_at").to_list()
    accounts = await User.find({"phone": rx}).to_list()
    latest = sorted([*leads, *bookings], key=lambda d: d.created_at, reverse=True)
    return {
        "name": latest[0].name if latest else (accounts[0].name if accounts else ""),
        "phone": latest[0].phone if latest else phone,
        "email": next((d.email for d in latest if d.email), accounts[0].email if accounts else None),
        "accounts": [{"id": str(u.id), "name": u.name, "email": u.email, "created_at": u.created_at, "is_verified": u.is_verified} for u in accounts],
        "leads": [lead_out(x) for x in leads],
        "bookings": [AdminBookingOut.of(b) for b in bookings],
    }


# ---- Team notes (the admin notepad; shared notes are every employee's notice board) ---

class TeamNoteIn(BaseModel):
    title: str = Field(default="", max_length=120)
    body: str = Field(default="", max_length=10000)
    color: Literal["white", "blue", "green", "yellow", "red"] = "white"
    pinned: bool = False
    shared: bool = False
    remind_on: date | None = None

    @model_validator(mode="after")
    def something(self):
        if not self.title.strip() and not self.body.strip():
            raise ValueError("Write a title or some text")
        return self


def _note_out(n: TeamNote, me: User) -> dict:
    return {"id": str(n.id), **n.model_dump(exclude={"id", "revision_id", "owner_id"}), "mine": n.owner_id == me.id}


@router.get("/notes")
async def list_notes(me: User = Depends(require_staff)):
    """Admins: their own notes plus notes other admins shared. Employees: shared notes only."""
    filt = {"$or": [{"owner_id": me.id}, {"shared": True}]} if me.role == "admin" else {"shared": True}
    rows = await TeamNote.find(filt).sort([("pinned", -1), ("updated_at", -1)]).to_list()
    return [_note_out(n, me) for n in rows]


async def _own_note(note_id: str, me: User) -> TeamNote:
    if me.role != "admin":
        raise HTTPException(403, "Only admins can write notes")
    note = await TeamNote.get(oid(note_id))
    if not note or note.owner_id != me.id:
        raise HTTPException(404, "Note not found")
    return note


@router.post("/notes", status_code=201)
async def create_note(body: TeamNoteIn, me: User = Depends(require_staff)):
    if me.role != "admin":
        raise HTTPException(403, "Only admins can write notes")
    note = TeamNote(owner_id=me.id, owner_name=me.name, **body.model_dump())
    await note.insert()
    return _note_out(note, me)


@router.put("/notes/{note_id}")
async def update_note(note_id: str, body: TeamNoteIn, me: User = Depends(require_staff)):
    note = await _own_note(note_id, me)
    for key, value in body.model_dump().items():
        setattr(note, key, value)
    note.updated_at = datetime.now(timezone.utc)
    await note.save()
    return _note_out(note, me)


@router.delete("/notes/{note_id}", status_code=204)
async def delete_note(note_id: str, me: User = Depends(require_staff)):
    note = await _own_note(note_id, me)
    await note.delete()
