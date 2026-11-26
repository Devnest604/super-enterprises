"""Numbers for the admin analytics page, computed in Python over the chosen
period (the agency's volumes are small). Dates are India dates."""

import re
from collections import Counter, defaultdict
from datetime import date, datetime, time, timedelta, timezone

from app.models import Booking, Lead, User
from app.routers.bookings import IST, today_ist

LEAD_LABELS = {"callback": "Callbacks", "contact": "Contact messages", "service_enquiry": "Service enquiries", "trip_request": "Trip requests"}


def _ist_date(dt: datetime) -> date:
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(IST).date()


def _buckets(start: date, end: date, days: int) -> list[tuple[date, date, str]]:
    """(first day, last day, label) per bar: days for a week or month, weeks for
    a quarter, months for a year."""
    out = []
    if days <= 31:
        d = start
        while d <= end:
            out.append((d, d, d.strftime("%d %b") if days > 7 else d.strftime("%a %d")))
            d += timedelta(days=1)
    elif days <= 120:
        d = start - timedelta(days=start.weekday())
        while d <= end:
            out.append((d, d + timedelta(days=6), d.strftime("%d %b")))
            d += timedelta(days=7)
    else:
        d = start.replace(day=1)
        while d <= end:
            nxt = (d.replace(day=28) + timedelta(days=4)).replace(day=1)
            out.append((d, nxt - timedelta(days=1), d.strftime("%b %Y")))
            d = nxt
    return out


def _digits(phone: str) -> str:
    return re.sub(r"\D", "", phone or "")[-10:]


async def build_analytics(days: int) -> dict:
    end = today_ist()
    start = end - timedelta(days=days - 1)
    since = datetime.combine(start, time.min, IST).astimezone(timezone.utc)

    leads = await Lead.find({"created_at": {"$gte": since}}).to_list()
    bookings = await Booking.find({"created_at": {"$gte": since}}).to_list()

    # Bars over time.
    buckets = _buckets(start, end, days)
    series = []
    for first, last, label in buckets:
        def inside(doc, first=first, last=last):
            return first <= _ist_date(doc.created_at) <= last

        series.append({
            "label": label,
            "bookings": sum(1 for b in bookings if inside(b)),
            "callbacks": sum(1 for x in leads if x.type == "callback" and inside(x)),
            "enquiries": sum(1 for x in leads if x.type != "callback" and inside(x)),
        })

    cases = [*leads, *bookings]
    closed = [c for c in cases if c.follow.status == "closed"]

    # Which team member attended each callback (the person it was assigned to).
    callbacks = [x for x in leads if x.type == "callback"]
    attended = Counter(x.follow.assigned_name or "Not attended yet" for x in callbacks)

    # Per team member: cases taken, closed, speed of first contact, enquiries that became bookings.
    booked_phones: dict[str, list[datetime]] = defaultdict(list)
    for b in await Booking.find({"created_at": {"$gte": since}}).to_list():
        booked_phones[_digits(b.phone)].append(b.created_at)
    team = await User.find({"role": {"$in": ["staff", "admin"]}}).sort("name").to_list()
    people = []
    for u in team:
        mine = [c for c in cases if c.follow.assigned_id == u.id]
        response = [
            (c.follow.first_contact_at - c.created_at).total_seconds() / 3600
            for c in mine
            if c.follow.first_contact_at
        ]
        converted = sum(
            1
            for x in mine
            if isinstance(x, Lead) and any(when > x.created_at for when in booked_phones.get(_digits(x.phone), []))
        )
        people.append({
            "id": str(u.id),
            "name": u.name,
            "role": u.role,
            "taken": len(mine),
            "open": sum(1 for c in mine if c.follow.status != "closed"),
            "closed": sum(1 for c in cases if c.follow.closed_by_id == u.id),
            "callbacks": sum(1 for x in callbacks if x.follow.assigned_id == u.id),
            "avg_first_contact_hours": round(sum(response) / len(response), 1) if response else None,
            "converted": converted,
        })

    top = Counter(b.package.title for b in bookings).most_common(6)
    return {
        "days": days,
        "start": start,
        "end": end,
        "series": series,
        "totals": {
            "bookings": len(bookings),
            "callbacks": len(callbacks),
            "enquiries": len(leads) - len(callbacks),
            "closed": len(closed),
            "open": len(cases) - len(closed),
            "estimated_value": sum(b.estimated_total for b in bookings if b.status in ("pending", "confirmed")),
        },
        "bookings_by_status": dict(Counter(b.status for b in bookings)),
        "leads_by_type": {LEAD_LABELS[k]: v for k, v in Counter(x.type for x in leads).items()},
        "closed_via": dict(Counter(c.follow.closed_via or "Not recorded" for c in closed)),
        "top_packages": [{"title": t, "count": n} for t, n in top],
        "callbacks_by_member": [{"name": n, "count": c} for n, c in attended.most_common()],
        "team": people,
    }
