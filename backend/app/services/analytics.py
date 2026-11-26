"""Numbers for the admin analytics page, computed in Python over the chosen
period (the agency's volumes are small). Dates are India dates. Every headline
figure is also computed for the period just before, so the page can compare."""

import re
from collections import Counter, defaultdict
from datetime import date, datetime, time, timedelta, timezone
from statistics import median

from app.models import Booking, Lead, Package, User
from app.routers.bookings import IST, today_ist

LEAD_LABELS = {"callback": "Callbacks", "contact": "Contact messages", "service_enquiry": "Service enquiries", "trip_request": "Trip requests"}


def _ist_date(dt: datetime) -> date:
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(IST).date()


def _utc(dt: datetime) -> datetime:
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def _buckets(start: date, end: date, days: int) -> list[tuple[date, date, str]]:
    """(first day, last day, label) per point: days for a week or month, weeks for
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


def _response_hours(cases: list) -> list[float]:
    """Hours from each case coming in to its first contact (cases contacted so far)."""
    return [
        (_utc(c.follow.first_contact_at) - _utc(c.created_at)).total_seconds() / 3600
        for c in cases
        if c.follow.first_contact_at
    ]


def _avg(values: list[float]) -> float | None:
    return round(sum(values) / len(values), 1) if values else None


def _converted(leads: list, bookings: list) -> list[tuple]:
    """(enquiry, the booking request it led to) for enquiries whose phone number
    made a booking request afterwards."""
    by_phone: dict[str, list] = defaultdict(list)
    for b in bookings:
        by_phone[_digits(b.phone)].append(b)
    out = []
    for x in leads:
        later = [b for b in by_phone.get(_digits(x.phone), []) if _utc(b.created_at) > _utc(x.created_at)]
        if later:
            out.append((x, min(later, key=lambda b: _utc(b.created_at))))
    return out


def _summary(leads: list, bookings: list) -> dict:
    """The headline figures for one period, so two periods can be compared."""
    cases = [*leads, *bookings]
    confirmed = [b for b in bookings if b.status == "confirmed"]
    return {
        "requests": len(cases),
        "bookings": len(bookings),
        "confirmed": len(confirmed),
        "confirmed_value": sum(b.estimated_total for b in confirmed),
        "closed": sum(1 for c in cases if c.follow.status == "closed"),
        "avg_first_contact_hours": _avg(_response_hours(cases)),
    }


async def _between(model, since: datetime, until: datetime | None = None) -> list:
    window = {"$gte": since} if until is None else {"$gte": since, "$lt": until}
    return await model.find({"created_at": window}).to_list()


async def build_analytics(days: int) -> dict:
    end = today_ist()
    start = end - timedelta(days=days - 1)
    since = datetime.combine(start, time.min, IST).astimezone(timezone.utc)
    prev_start = start - timedelta(days=days)
    prev_end = start - timedelta(days=1)
    prev_since = datetime.combine(prev_start, time.min, IST).astimezone(timezone.utc)

    leads = await _between(Lead, since)
    bookings = await _between(Booking, since)
    prev_leads = await _between(Lead, prev_since, since)
    prev_bookings = await _between(Booking, prev_since, since)

    def count(docs, first, last, keep=lambda d: True):
        return sum(1 for d in docs if keep(d) and first <= _ist_date(d.created_at) <= last)

    # Requests over time, each point beside the same point of the previous period.
    prev_buckets = _buckets(prev_start, prev_end, days)
    series = []
    for i, (first, last, label) in enumerate(_buckets(start, end, days)):
        prev = prev_buckets[i] if i < len(prev_buckets) else None
        series.append({
            "label": label,
            "requests": count(leads, first, last) + count(bookings, first, last),
            "previous": count(prev_leads, *prev[:2]) + count(prev_bookings, *prev[:2]) if prev else None,
            "bookings": count(bookings, first, last),
            "confirmed": count(bookings, first, last, lambda b: b.status == "confirmed"),
            "callbacks": count(leads, first, last, lambda x: x.type == "callback"),
            "enquiries": count(leads, first, last, lambda x: x.type != "callback"),
        })

    cases = [*leads, *bookings]
    closed = [c for c in cases if c.follow.status == "closed"]
    callbacks = [x for x in leads if x.type == "callback"]
    attended = Counter(x.follow.assigned_name or "Not attended yet" for x in callbacks)

    # From enquiry to trip: enquiries whose phone later made a booking request, and how many were confirmed.
    converted = _converted(leads, bookings)
    funnel = [
        {"label": "Enquiries and callbacks", "value": len(leads)},
        {"label": "Became a booking request", "value": len(converted)},
        {"label": "Trip confirmed", "value": sum(1 for _, b in converted if b.status == "confirmed")},
    ]

    # How quickly someone first contacts a new case.
    hours = _response_hours(cases)
    response = {
        "avg_hours": _avg(hours),
        "median_hours": round(median(hours), 1) if hours else None,
        "within_2h": sum(1 for h in hours if h <= 2),
        "contacted": len(hours),
        "not_contacted": sum(1 for c in cases if not c.follow.first_contact_at and c.follow.status != "closed"),
    }

    # Every open case, whenever it came in, by how long it has been waiting.
    now = datetime.now(timezone.utc)
    still_open = [
        *await Lead.find({"follow.status": {"$ne": "closed"}}).to_list(),
        *await Booking.find({"follow.status": {"$ne": "closed"}}).to_list(),
    ]
    ages = [(now - _utc(c.created_at)).total_seconds() / 86400 for c in still_open]
    backlog = [
        {"label": "Under 1 day", "value": sum(1 for a in ages if a < 1)},
        {"label": "1 to 3 days", "value": sum(1 for a in ages if 1 <= a < 3)},
        {"label": "3 to 7 days", "value": sum(1 for a in ages if 3 <= a < 7)},
        {"label": "Over a week", "value": sum(1 for a in ages if a >= 7)},
    ]

    # Where booking requests go: the category and destination of the package asked for.
    slugs = list({b.package.slug for b in bookings})
    packages = {p.slug: p for p in await Package.find({"slug": {"$in": slugs}}).to_list()} if slugs else {}
    by_category = Counter(packages[b.package.slug].category if b.package.slug in packages else "other" for b in bookings)
    by_destination = Counter(
        packages[b.package.slug].destination if b.package.slug in packages else b.package.title for b in bookings
    )

    # Per team member: cases taken, closed, speed of first contact, enquiries that became bookings.
    team = await User.find({"role": {"$in": ["staff", "admin"]}}).sort("name").to_list()
    people = []
    for u in team:
        mine = [c for c in cases if c.follow.assigned_id == u.id]
        mine_hours = _response_hours(mine)
        people.append({
            "id": str(u.id),
            "name": u.name,
            "role": u.role,
            "taken": len(mine),
            "open": sum(1 for c in mine if c.follow.status != "closed"),
            "closed": sum(1 for c in cases if c.follow.closed_by_id == u.id),
            "callbacks": sum(1 for x in callbacks if x.follow.assigned_id == u.id),
            "avg_first_contact_hours": _avg(mine_hours),
            "within_2h": sum(1 for h in mine_hours if h <= 2),
            "contacted": len(mine_hours),
            "converted": sum(1 for x, _ in converted if x.follow.assigned_id == u.id),
        })

    live = [b for b in bookings if b.status in ("pending", "confirmed")]
    top = Counter(b.package.title for b in bookings).most_common(6)
    return {
        "days": days,
        "start": start,
        "end": end,
        "previous_start": prev_start,
        "previous_end": prev_end,
        "series": series,
        "summary": _summary(leads, bookings),
        "previous": _summary(prev_leads, prev_bookings),
        "totals": {
            "bookings": len(bookings),
            "callbacks": len(callbacks),
            "enquiries": len(leads) - len(callbacks),
            "closed": len(closed),
            "open": len(cases) - len(closed),
            "estimated_value": sum(b.estimated_total for b in live),
            "pending_value": sum(b.estimated_total for b in bookings if b.status == "pending"),
            "average_value": round(sum(b.estimated_total for b in live) / len(live)) if live else 0,
        },
        "funnel": funnel,
        "response": response,
        "backlog": backlog,
        "bookings_by_status": dict(Counter(b.status for b in bookings)),
        "bookings_by_category": dict(by_category),
        "top_destinations": [{"name": n, "count": c} for n, c in by_destination.most_common(6)],
        "leads_by_type": {LEAD_LABELS[k]: v for k, v in Counter(x.type for x in leads).items()},
        "closed_via": dict(Counter(c.follow.closed_via or "Not recorded" for c in closed)),
        "top_packages": [{"title": t, "count": n} for t, n in top],
        "callbacks_by_member": [{"name": n, "count": c} for n, c in attended.most_common()],
        "team": people,
    }
