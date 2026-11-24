"""Check the SMTP settings in backend/.env by sending one test email.

    .\\.venv\\Scripts\\python -m scripts.test_email you@example.com
"""

import smtplib
import socket
import sys

from app.config import get_settings
from app.services.email import _layout, build_message, deliver


def main() -> int:
    if len(sys.argv) != 2 or "@" not in sys.argv[1]:
        print("Usage: python -m scripts.test_email <recipient@example.com>")
        return 2
    to = sys.argv[1]
    s = get_settings()
    if not s.smtp_host:
        print("SMTP_HOST is empty in backend/.env, so emails are only printed in the API log.")
        return 1

    print(f"Server : {s.smtp_host}:{s.smtp_port} ({'SSL' if s.smtp_port == 465 else 'STARTTLS'})")
    print(f"Login  : {s.smtp_user or '(none)'}")
    print(f"From   : {s.smtp_from}")
    print(f"To     : {to}")
    msg = build_message(
        to,
        "Test email — Super Enterprises website",
        "This is a test email from the Super Enterprises website. If you can read it, email sending works.",
        _layout("Email is working", "<p>This is a test email from the Super Enterprises website. If you can read it, email sending works.</p>"),
    )
    try:
        deliver(msg)
    except smtplib.SMTPAuthenticationError as e:
        print(f"\nLogin refused ({e.smtp_code}). Check SMTP_USER / SMTP_PASSWORD.")
        print("Gmail and Yahoo need an *app password* (with 2-step verification on), not your normal password.")
        return 1
    except smtplib.SMTPSenderRefused as e:
        print(f"\nThe server refused the sender ({e.smtp_code}). SMTP_FROM must use an address this account may send as.")
        return 1
    except (socket.gaierror, ConnectionError, TimeoutError, OSError) as e:
        print(f"\nCould not connect: {e}. Check SMTP_HOST and SMTP_PORT (587 for STARTTLS, 465 for SSL).")
        return 1
    except smtplib.SMTPException as e:
        print(f"\nSMTP error: {e}")
        return 1
    print("\nSent. Check the inbox (and the spam folder).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
