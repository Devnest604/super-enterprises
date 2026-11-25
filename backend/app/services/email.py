"""Outgoing email. Sent over SMTP when SMTP_HOST is set; otherwise logged, so
links can be followed in development. Call `send_email` via FastAPI
BackgroundTasks so requests never wait on the mail server."""

import logging
import smtplib
from email.message import EmailMessage
from html import escape

from app.config import get_settings

log = logging.getLogger("app.email")

# Tests replace this list's contents to inspect what would have been sent.
OUTBOX: list[EmailMessage] = []


def build_message(to: str, subject: str, text: str, html: str) -> EmailMessage:
    s = get_settings()
    msg = EmailMessage()
    msg["From"] = s.smtp_from
    msg["To"] = to
    msg["Subject"] = subject
    msg.set_content(text)
    msg.add_alternative(html, subtype="html")
    return msg


def deliver(msg: EmailMessage) -> None:
    """Sends over SMTP and raises on any failure. Port 465 uses implicit TLS
    (SMTP_SSL); any other port upgrades with STARTTLS (587 is the usual one)."""
    s = get_settings()
    if s.smtp_port == 465:
        smtp = smtplib.SMTP_SSL(s.smtp_host, s.smtp_port, timeout=20)
    else:
        smtp = smtplib.SMTP(s.smtp_host, s.smtp_port, timeout=20)
    with smtp:
        if s.smtp_port != 465:
            smtp.starttls()
        if s.smtp_user:
            smtp.login(s.smtp_user, s.smtp_password)
        smtp.send_message(msg)


def send_email(to: str, subject: str, text: str, html: str) -> None:
    msg = build_message(to, subject, text, html)
    OUTBOX.append(msg)
    del OUTBOX[:-50]  # keep memory bounded

    if not get_settings().smtp_host:
        log.warning("SMTP not configured — email to %s not sent.\nSubject: %s\n\n%s", to, subject, text)
        return
    try:
        deliver(msg)
        log.info("Email sent to %s: %s", to, subject)
    except Exception:  # noqa: BLE001 — never let email failure break the request
        log.exception("Failed to send email to %s", to)


def _layout(title: str, body_html: str, button: tuple[str, str] | None = None) -> str:
    btn = ""
    if button:
        label, url = button
        btn = (
            f'<p style="margin:32px 0"><a href="{escape(url)}" style="background:#b5562f;color:#f6f0e6;'
            f'padding:14px 28px;border-radius:999px;text-decoration:none;font-weight:600">{escape(label)}</a></p>'
        )
    return f"""<!doctype html><html><body style="margin:0;background:#f6f0e6;font-family:Arial,sans-serif;color:#2b211b">
<div style="max-width:560px;margin:0 auto;padding:40px 24px">
<p style="font-family:Georgia,serif;font-size:26px;margin:0">Super Enterprises</p>
<p style="font-size:11px;letter-spacing:3px;color:#b08d57;margin:4px 0 32px">TOURS &amp; TRAVELS · UDUPI · SINCE 1991</p>
<h1 style="font-family:Georgia,serif;font-weight:normal;font-size:28px">{escape(title)}</h1>
{body_html}{btn}
<p style="font-size:12px;color:#6b5d52;border-top:1px solid #e8dcc8;padding-top:16px;margin-top:40px">
Rehman Commercial Centre, Near Service Bus Stand, Udupi 576101</p></div></body></html>"""


def verification_email(name: str, url: str) -> tuple[str, str, str]:
    subject = "Confirm your email — Super Enterprises"
    text = f"Hello {name},\n\nPlease confirm your email address by opening this link:\n{url}\n\nThe link is valid for 48 hours."
    html = _layout(
        "Confirm your email",
        f"<p>Hello {escape(name)},</p><p>Welcome to Super Enterprises. Please confirm your email address so you can send booking requests.</p>"
        "<p style='color:#6b5d52;font-size:13px'>The link is valid for 48 hours.</p>",
        ("Confirm email", url),
    )
    return subject, text, html


def reset_email(name: str, url: str) -> tuple[str, str, str]:
    subject = "Reset your password — Super Enterprises"
    text = f"Hello {name},\n\nReset your password using this link (valid for 1 hour):\n{url}\n\nIf you did not ask for this, ignore this email."
    html = _layout(
        "Reset your password",
        f"<p>Hello {escape(name)},</p><p>We received a request to reset your password.</p>"
        "<p style='color:#6b5d52;font-size:13px'>The link is valid for 1 hour. If you did not ask for this, you can ignore this email.</p>",
        ("Choose a new password", url),
    )
    return subject, text, html


# ---- Booking requests ---------------------------------------------------------

def format_money(amount: int, currency: str) -> str:
    """₹1,25,000 for INR (Indian digit grouping); "USD 1,250" otherwise."""
    if currency != "INR":
        return f"{currency} {amount:,}"
    s = str(amount)
    head, tail = s[:-3], s[-3:]
    groups = []
    while len(head) > 2:
        groups.insert(0, head[-2:])
        head = head[:-2]
    if head:
        groups.insert(0, head)
    return "₹" + ",".join([*groups, tail]) if groups else "₹" + tail


def _booking_lines(b) -> list[tuple[str, str]]:
    travellers = f"{b.adults} adult{'s' if b.adults != 1 else ''}"
    if b.children:
        travellers += f", {b.children} child{'ren' if b.children != 1 else ''}"
    return [
        ("Reference", b.ref),
        ("Package", f"{b.package.title} ({b.package.duration_days}D/{b.package.duration_nights}N)"),
        ("Start date", b.start_date.strftime("%d %b %Y")),
        ("Travellers", travellers),
        ("Estimate", f"{format_money(b.estimated_total, b.currency)} (adults; final price confirmed by our team)"),
    ]


def _table(rows: list[tuple[str, str]]) -> str:
    cells = "".join(
        f"<tr><td style='padding:8px 16px 8px 0;color:#6b5d52;white-space:nowrap;vertical-align:top'>{escape(k)}</td>"
        f"<td style='padding:8px 0'>{escape(v)}</td></tr>"
        for k, v in rows
    )
    return f"<table style='border-collapse:collapse;font-size:14px;margin:24px 0'>{cells}</table>"


def _text_rows(rows: list[tuple[str, str]]) -> str:
    return "\n".join(f"{k}: {v}" for k, v in rows)


def booking_received_email(b, url: str) -> tuple[str, str, str]:
    rows = _booking_lines(b)
    subject = f"Booking request received ({b.ref}) — Super Enterprises"
    text = (
        f"Hello {b.name},\n\nThank you. We have received your booking request:\n\n{_text_rows(rows)}\n\n"
        "Our team will call you to confirm availability and the final price. No payment has been taken.\n\n"
        f"Track your request: {url}"
    )
    html = _layout(
        "We have your booking request",
        f"<p>Hello {escape(b.name)},</p><p>Thank you for choosing Super Enterprises. Our team will call you to confirm "
        "availability and the final price. No payment has been taken.</p>" + _table(rows),
        ("View my bookings", url),
    )
    return subject, text, html


def booking_alert_email(b, event: str, url: str) -> tuple[str, str, str]:
    """Staff alert. `event` is "new" or "cancelled"."""
    rows = [*_booking_lines(b), ("Customer", b.name), ("Phone", b.phone), ("Email", b.email)]
    if b.special_requests:
        rows.append(("Requests", b.special_requests))
    heading = "New booking request" if event == "new" else "Booking request cancelled by the customer"
    subject = f"{heading}: {b.ref} — {b.package.title}"
    text = f"{heading}\n\n{_text_rows(rows)}\n\n{url}"
    html = _layout(heading, _table(rows), ("Open the website", url))
    return subject, text, html


STATUS_COPY = {
    "confirmed": (
        "Your booking is confirmed",
        "Good news: your booking request is confirmed. Our team will be in touch about payment and travel documents.",
    ),
    "declined": (
        "We could not confirm your booking",
        "We are sorry: we cannot confirm this booking request. Please call us and we will gladly suggest other dates or packages.",
    ),
    "cancelled": (
        "Your booking has been cancelled",
        "Your booking has been cancelled by our team. If you did not expect this, please call us.",
    ),
}


def booking_status_email(b, url: str) -> tuple[str, str, str]:
    """Sent to the customer when the agency confirms, declines or cancels a request."""
    heading, intro = STATUS_COPY[b.status]
    rows = _booking_lines(b)
    note_text = f"\n\nA note from our team:\n{b.admin_note}" if b.admin_note else ""
    note_html = (
        f"<p style='background:#e8dcc8;padding:12px 16px;border-radius:12px'><strong>A note from our team:</strong><br>{escape(b.admin_note)}</p>"
        if b.admin_note
        else ""
    )
    subject = f"{heading} ({b.ref}) — Super Enterprises"
    text = f"Hello {b.name},\n\n{intro}{note_text}\n\n{_text_rows(rows)}\n\nYour bookings: {url}"
    html = _layout(heading, f"<p>Hello {escape(b.name)},</p><p>{escape(intro)}</p>{note_html}" + _table(rows), ("View my bookings", url))
    return subject, text, html


def review_alert_email(r, url: str) -> tuple[str, str, str]:
    """Staff alert: a review is waiting for approval."""
    rows = [
        ("Package", r.package_title),
        ("Rating", f"{r.rating} out of 5"),
        ("By", r.author_name),
        ("Title", r.title or "—"),
        ("Review", r.comment),
    ]
    subject = f"New review to approve: {r.package_title} ({r.rating}/5)"
    text = f"A traveller reviewed {r.package_title}. It is not public until you approve it.\n\n{_text_rows(rows)}\n\n{url}"
    html = _layout("New review to approve", "<p>It is not public until you approve it.</p>" + _table(rows), ("Review it", url))
    return subject, text, html


def lead_alert_email(lead) -> tuple[str, str, str]:
    labels = {"contact": "Contact message", "callback": "Callback request", "service_enquiry": "Service enquiry", "trip_request": "Trip request"}
    heading = f"New {labels.get(lead.type, 'enquiry').lower()}"
    rows = [("Name", lead.name), ("Phone", lead.phone)]
    for key, label in (
        ("email", "Email"),
        ("preferred_time", "Best time"),
        ("preferred_contact", "Prefers"),
        ("service_slug", "Service"),
        ("package_slug", "Package"),
        ("subject", "Subject"),
        ("message", "Message"),
    ):
        if getattr(lead, key, None):
            rows.append((label, str(getattr(lead, key))))
    rows += [(k.replace("_", " ").capitalize(), v) for k, v in (lead.details or {}).items()]
    subject = f"{heading} from {lead.name}"
    return subject, f"{heading}\n\n{_text_rows(rows)}", _layout(heading, _table(rows))
