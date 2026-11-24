"""Email + password accounts.

Sessions use two httpOnly cookies: a short-lived access token (sent on every
API call) and a long-lived refresh token scoped to /api/v1/auth. A readable
`se_session=1` cookie only tells the frontend "probably signed in"; it grants
nothing. The website proxies /api/v1 to this API, so all cookies are first-party.
"""

from datetime import timedelta

from beanie import PydanticObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, Response
from pymongo.errors import DuplicateKeyError

from app.config import get_settings
from app.deps import ACCESS_COOKIE, get_current_user
from app.limiter import limiter
from app.models import User
from app.schemas.auth import (
    ChangePasswordIn,
    ForgotIn,
    LoginIn,
    ProfileIn,
    ResetIn,
    SignupIn,
    TokenIn,
    UserOut,
)
from app.security import DUMMY_HASH, create_token, decode_token, hash_password, verify_password
from app.services.email import reset_email, send_email, verification_email

router = APIRouter(prefix="/auth", tags=["auth"])

REFRESH_COOKIE = "se_refresh"
SESSION_HINT_COOKIE = "se_session"
REFRESH_PATH = "/api/v1/auth"


def _set_session(response: Response, user: User) -> None:
    s = get_settings()
    uid = str(user.id)
    access_ttl = timedelta(minutes=s.access_ttl_minutes)
    refresh_ttl = timedelta(days=s.refresh_ttl_days)
    common = {"secure": s.cookie_secure, "samesite": "lax"}
    response.set_cookie(
        ACCESS_COOKIE, create_token(uid, "access", access_ttl, user.token_version),
        max_age=int(access_ttl.total_seconds()), httponly=True, path="/", **common,
    )
    response.set_cookie(
        REFRESH_COOKIE, create_token(uid, "refresh", refresh_ttl, user.token_version),
        max_age=int(refresh_ttl.total_seconds()), httponly=True, path=REFRESH_PATH, **common,
    )
    response.set_cookie(SESSION_HINT_COOKIE, "1", max_age=int(refresh_ttl.total_seconds()), path="/", **common)


def _clear_session(response: Response) -> None:
    response.delete_cookie(ACCESS_COOKIE, path="/")
    response.delete_cookie(REFRESH_COOKIE, path=REFRESH_PATH)
    response.delete_cookie(SESSION_HINT_COOKIE, path="/")


def _send_verification(tasks: BackgroundTasks, user: User) -> None:
    token = create_token(str(user.id), "verify", timedelta(hours=48))
    url = f"{get_settings().site_url}/verify-email?token={token}"
    tasks.add_task(send_email, user.email, *verification_email(user.name, url))


async def _user_from(payload: dict | None) -> User | None:
    if not payload:
        return None
    try:
        return await User.get(PydanticObjectId(payload["sub"]))
    except (InvalidId, KeyError):
        return None


@router.post("/signup", status_code=201, response_model=UserOut)
@limiter.limit("5/minute")
async def signup(request: Request, body: SignupIn, response: Response, tasks: BackgroundTasks):
    if await User.find_one(User.email == body.email):
        raise HTTPException(409, "An account with this email already exists. Try signing in.")
    user = User(name=body.name.strip(), email=body.email, phone=body.phone, password_hash=hash_password(body.password))
    try:
        await user.insert()
    except DuplicateKeyError:
        raise HTTPException(409, "An account with this email already exists. Try signing in.") from None
    _send_verification(tasks, user)
    _set_session(response, user)
    return UserOut.of(user)


@router.post("/login", response_model=UserOut)
@limiter.limit("10/minute")
async def login(request: Request, body: LoginIn, response: Response):
    user = await User.find_one(User.email == body.email.lower())
    # Always run a hash check so response time does not reveal unknown emails.
    ok = verify_password(body.password, user.password_hash if user else DUMMY_HASH)
    if not user or not ok:
        raise HTTPException(401, "Incorrect email or password")
    _set_session(response, user)
    return UserOut.of(user)


@router.post("/refresh", response_model=UserOut)
@limiter.limit("30/minute")
async def refresh(request: Request, response: Response):
    payload = decode_token(request.cookies.get(REFRESH_COOKIE, ""), "refresh")
    user = await _user_from(payload)
    if not user or user.token_version != payload.get("ver"):
        _clear_session(response)
        raise HTTPException(401, "Session expired")
    _set_session(response, user)  # rotate both tokens
    return UserOut.of(user)


@router.post("/logout", status_code=204)
async def logout(response: Response):
    _clear_session(response)


@router.get("/me", response_model=UserOut)
async def me(user: User = Depends(get_current_user)):
    return UserOut.of(user)


@router.patch("/me", response_model=UserOut)
async def update_me(body: ProfileIn, user: User = Depends(get_current_user)):
    if body.name is not None:
        user.name = body.name.strip()
    if body.phone is not None:
        user.phone = body.phone
    await user.save()
    return UserOut.of(user)


@router.post("/change-password", response_model=UserOut)
@limiter.limit("5/minute")
async def change_password(request: Request, body: ChangePasswordIn, response: Response, user: User = Depends(get_current_user)):
    if not verify_password(body.current_password, user.password_hash):
        raise HTTPException(400, "Your current password is incorrect")
    user.password_hash = hash_password(body.new_password)
    user.token_version += 1  # signs out every other session
    await user.save()
    _set_session(response, user)
    return UserOut.of(user)


@router.post("/verify-email", response_model=UserOut)
@limiter.limit("10/minute")
async def verify_email(request: Request, body: TokenIn):
    user = await _user_from(decode_token(body.token, "verify"))
    if not user:
        raise HTTPException(400, "This confirmation link is invalid or has expired")
    if not user.is_verified:
        user.is_verified = True
        await user.save()
    return UserOut.of(user)


@router.post("/resend-verification", status_code=204)
@limiter.limit("3/minute")
async def resend_verification(request: Request, tasks: BackgroundTasks, user: User = Depends(get_current_user)):
    if not user.is_verified:
        _send_verification(tasks, user)


@router.post("/forgot-password", status_code=204)
@limiter.limit("3/minute")
async def forgot_password(request: Request, body: ForgotIn, tasks: BackgroundTasks):
    # Same response whether or not the account exists.
    user = await User.find_one(User.email == body.email.lower())
    if user:
        token = create_token(str(user.id), "reset", timedelta(hours=1), user.token_version)
        url = f"{get_settings().site_url}/reset-password?token={token}"
        tasks.add_task(send_email, user.email, *reset_email(user.name, url))


@router.post("/reset-password", status_code=204)
@limiter.limit("5/minute")
async def reset_password(request: Request, body: ResetIn):
    payload = decode_token(body.token, "reset")
    user = await _user_from(payload)
    # token_version makes the link single-use: resetting bumps it.
    if not user or user.token_version != payload.get("ver"):
        raise HTTPException(400, "This reset link is invalid or has expired")
    user.password_hash = hash_password(body.password)
    user.token_version += 1
    user.is_verified = True  # they proved they own the inbox
    await user.save()
