r"""Give an existing account admin rights (or take them away).

The person must sign up on the website first. Run from backend/:
    .\.venv\Scripts\python -m scripts.make_admin owner@example.com
    .\.venv\Scripts\python -m scripts.make_admin owner@example.com --revoke
"""

import asyncio
import sys

from app.config import get_settings
from app.db import init_db
from app.models import User


async def main(email: str, revoke: bool) -> int:
    s = get_settings()
    client = await init_db(s.mongodb_uri, s.mongodb_db)
    try:
        user = await User.find_one({"email": email.strip().lower()})
        if not user:
            print(f"No account with the email {email}. Sign up on the website first, then run this again.")
            return 1
        user.role = "user" if revoke else "admin"
        await user.save()
        print(f"{user.name} <{user.email}> is now {'a regular user' if revoke else 'an admin'}.")
        if not revoke:
            print("Sign out and in again (or wait 15 minutes) if they are already signed in.")
        return 0
    finally:
        await client.close()


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--revoke"]
    if len(args) != 1 or "@" not in args[0]:
        print("Usage: python -m scripts.make_admin <email> [--revoke]")
        sys.exit(2)
    sys.exit(asyncio.run(main(args[0], "--revoke" in sys.argv)))
