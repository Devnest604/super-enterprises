# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

New website for **Super Enterprises**, a travel agency in Udupi (since 1991, IATA-accredited). It lists Umrah & Hajj and India holiday packages and presents the agency's 9 travel services. The approved build plan, with its 7 phases, is at `C:\Users\ASUS\.claude\plans\plan-a-web-application-lazy-tarjan-of-9e70faea-d668-4adf-916a-8a0f436eb91d.md`.

**Status:** phases 1–6 are done. They covered the foundation; the public site (home, packages with filters and detail pages, services with their enquiry forms, About, Contact, legal pages and the 404 page); accounts (signup, login, email verification, password reset, and the profile and account area); booking requests (the request form, My bookings with cancel, and customer and agency emails); the admin dashboard (overview, booking confirm/decline/cancel with a note that emails the customer, the enquiries inbox, package create/edit/publish/archive, reviews and the users list); and reviews, testimonials and SEO (reviews after a finished trip with admin moderation, featured reviews as home testimonials, sitemap, robots, share image, canonical links and structured data).

**Next is phase 7, deployment** (hosting, production env settings including `SITE_URL` and `COOKIE_SECURE=true`, uvicorn `--forwarded-allow-ips`). Not built yet: Cloudinary image upload (admins paste image links), admin role management in the UI (use `scripts/make_admin.py`), and a Lighthouse/accessibility audit. Update this file as phases land.

Content rules:
- Use https://superenterprisesudupi.com/ only as a source of **business facts**.
- Use https://www.thrillophilia.com/ only as a **UX reference**. Never copy its content or assets.
- Packages, prices, ratings and all photos are **placeholders**. The photos are Unsplash images in `backend/app/seed_data.py` and `frontend/lib/images.js`. Contact details and the 9 services are real.
- **Never invent testimonials, reviews, statistics or dated milestones.** Home testimonials are featured real reviews plus `frontend/lib/testimonials.js`, which stays empty until the agency supplies real ones; the section hides itself when there are none.

## Setup and commands

The machine runs Windows with PowerShell 5.1: chain commands with `;`, not `&&`. Docker and a local MongoDB are **not** installed. The database is **MongoDB Atlas**.

- `backend/.env` (copied from `.env.example`) needs `MONGODB_URI` and `JWT_SECRET`, which must be at least 32 characters; startup fails without it. It also holds `COOKIE_SECURE` (false in development), `SITE_URL` (the base for email links), `FRONTEND_ORIGINS`, the optional `SMTP_*` settings and `NOTIFY_EMAIL` (the agency inbox for booking and enquiry alerts; empty = no alerts).
- `frontend/.env.local` holds `API_INTERNAL_URL` (default `http://localhost:8000`) and `SITE_URL`, the public address used by the sitemap, robots.txt, canonical links, share images and structured data (default `http://localhost:3000`; set it in production).

```powershell
# backend (from backend/)
.\.venv\Scripts\python -m uvicorn app.main:app --reload        # API :8000, Swagger at /docs
.\.venv\Scripts\python -m scripts.seed                         # upsert services + packages by slug
.\.venv\Scripts\python -m scripts.test_email you@example.com # send one email with the SMTP settings in .env
.\.venv\Scripts\python -m scripts.make_admin you@example.com  # give an existing account admin rights (--revoke to undo)
.\.venv\Scripts\python -m pytest                               # all tests
.\.venv\Scripts\python -m pytest tests/test_bookings.py::test_booking_validation
# frontend (from frontend/)
npm run dev; npm run lint; npm run build
```

- `.claude/launch.json` defines the preview servers `web` (Next) and `api` (uvicorn). If port 3000 is busy, `web` may move to 3001; that origin must then also be listed in `FRONTEND_ORIGINS`.
- Tests use the real Atlas database, with a throwaway `<MONGODB_DB>_test` database that `tests/conftest.py` re-seeds and drops for every test. If Mongo is unreachable, the tests **skip**, so a run where everything skipped is not a pass. The fixture also forces `smtp_host=""` and `notify_email="desk@example.test"`, so tests never send real mail. `tests/` is a package, so test modules can share helpers (`test_bookings.py` imports from `test_auth.py`). Rate limits count every request (even 422s), so a test making many calls must `limiter.reset()` partway through.
- SMTP: port 465 uses SSL, any other port STARTTLS (`services/email.py:deliver`). With no `SMTP_HOST`, emails are not sent. They are **printed in the API log, including their links**, so verification and reset can be tested by opening the link from the log.

## Architecture

There are two apps. **The browser never calls FastAPI directly.** `frontend/next.config.mjs` rewrites `/api/v1/*` to `API_INTERNAL_URL`, so auth cookies stay first-party. `lib/api.js` uses `/api/v1` in the browser and `API_INTERNAL_URL` on the server. Because requests reach FastAPI from the Next server, production uvicorn needs `--forwarded-allow-ips` set to the Next host; otherwise the rate limits apply per server instead of per visitor.

### backend/ (FastAPI + Beanie 2 on pymongo's `AsyncMongoClient`, not Motor)
- `app/models/__init__.py:DOCUMENT_MODELS` is the registry that `init_beanie` uses. A new Document model must be added there.
- `app/main.py:create_app()` is an app factory, and its lifespan connects to the DB. `ASGITransport` in tests skips the lifespan, so `conftest.py` calls `init_db` itself.
- Every route is under `/api/v1`, with one router per domain in `app/routers/`. Rate limits come from the slowapi `limiter` in `app/limiter.py`; a decorated endpoint must take `request: Request`.
- **Leads:** every no-login enquiry (callback, contact, service enquiry) is a single `Lead` document with a `type` field. Each `Service` declares its own `enquiry_fields`. `POST /leads/service-enquiry` enforces that service's required fields and drops any keys it doesn't declare. Lead forms carry a hidden `website` honeypot field.
- `Package.price` is the final per-adult price used for filtering and sorting. `original_price` is the optional struck-through price.
- **Auth** lives in `routers/auth.py`, `security.py` (Argon2 hashing and JWTs) and `deps.py`:
  - **Cookies:**
    - `se_access` is an httpOnly JWT that lasts 15 minutes, with path `/`.
    - `se_refresh` is an httpOnly JWT that lasts 30 days, with path `/api/v1/auth`; it is rotated on every refresh.
    - `se_session=1` is a readable *hint* cookie that grants nothing.
  - `User.token_version` is embedded in every token. A password reset or change bumps it, which revokes all older sessions and makes each reset link single-use.
  - Guard routes with `Depends(get_current_user)`, `require_verified` or `require_admin`.
- **Bookings** (`routers/bookings.py`): `POST /bookings` (`require_verified`), `GET /bookings/me`, `PATCH /bookings/{id}/cancel`. A `Booking` stores a `PackageSnapshot` and the user's contact details as they were at request time, plus a short `ref` such as `SE-7K3QX2` that customers quote on the phone. `estimated_total` is price × adults; the agency prices children. Dates are checked against India time (`today_ist()`): the start must be from tomorrow to two years ahead. One open request per package and date; at most 10 open requests per user. Cancelling is allowed while `pending`/`confirmed` and before the start date; the API returns this as `can_cancel`. Another user's booking returns 404, never 403.
- **Admin** (`routers/admin.py`, prefix `/admin`, the whole router depends on `require_admin`): stats, bookings list + `PATCH /admin/bookings/{id}` (status and/or `admin_note`; allowed moves are in `TRANSITIONS`; a status change emails the customer via `booking_status_email`, a note-only change does not), leads list + status, packages CRUD (`PackageIn` in `schemas/admin.py` validates slugs, renumbers itinerary days, and only accepts image links from `IMAGE_HOSTS`, which must match `images.remotePatterns` in `next.config.mjs`), and users. Packages are archived, never deleted, because bookings reference them.
- **Reviews** (`routers/reviews.py`, `models/review.py`): `POST /reviews` for the user's own booking that is `confirmed` and whose last day has passed (`schemas/booking.py:trip_ended`), one per booking (unique `booking_id`). `GET /bookings/me` returns `can_review` and the user's `review`. Reviews start `pending` and are public only when an admin approves them (`PATCH /admin/reviews/{id}`); every status change recomputes the package's `rating_avg`/`rating_count` from approved reviews (`refresh_rating`), replacing the placeholder seed ratings once real reviews exist. Only approved reviews can be `featured`; `GET /reviews/featured` feeds the home testimonials. Authors appear as "Asha R." (`public_name`). New reviews alert `NOTIFY_EMAIL`.
- `services/email.py:send_email` should be called through `BackgroundTasks`. Tests inspect the would-be emails in `OUTBOX`. Booking requests email the customer, and booking requests, cancellations and every lead alert `NOTIFY_EMAIL`. Use `format_money()` for amounts (Indian digit grouping).

### frontend/ (Next.js 16.4, React 19, JavaScript, Tailwind 4)
- **This Next version differs from training data.** Read `frontend/node_modules/next/dist/docs/` before using an unfamiliar API. Middleware is now `proxy.js`.
- `cacheComponents` is **on**. Uncached dynamic values in server components fail the build unless they use `"use cache"` + `cacheLife`, sit inside `<Suspense>`, or run on the client; this includes `new Date()` (use `getCurrentYear()` from `components/layout/CurrentYear.jsx`). Anything that reads `searchParams` or `params` renders inside `<Suspense>`, as in `PackagesListing.jsx` and `app/packages/[slug]/page.js`. `generateStaticParams` **must return at least one param**.
- **Server data goes through `lib/data.js`.** Every function there is `"use cache"` and tagged `packages` or `services`. The list functions fall back to empty results when the API is down, so the site still builds without the backend.
- **Client calls** use `lib/api.js:api()`. It sends cookies, throws `ApiError` with a readable `message`, and on a 401 refreshes the session once and retries.
- **Auth UI:**
  - `components/auth/AuthProvider.jsx` provides `useAuth()`, which exposes `user`, `loading`, `signedOut`, `login`, `signup`, `logout`, `setUser` and `openAuth({ mode, reason, onSuccess })`. `openAuth` shows a sign-in modal that keeps the user on the current page.
  - `proxy.js` redirects `/account` and `/admin` to `/login?next=` when the `se_session` hint is missing. `AccountShell.jsx` also guards on the client.
  - Pass every `next` target through `safeNext()`.
  - Client-component pages can't export `metadata`, so their titles live in a small server `layout.js` beside them.
- **Booking UI:** `BookingPanel` → `openAuth` if signed out → `BookingDialog`. The dialog shows "confirm your email first" (resend, re-check via `reload()`) until `user.is_verified`, then the form (date, adult/child steppers, requests, live estimate), then the reference. `app/account/bookings/page.js` lists requests with status badges and a cancel confirmation.
- **Admin UI** (`app/admin/`, `components/admin/`): all client pages inside `AdminShell`, which shows "Staff only" to non-admins. The layout sets `export const instant = false` (client-only, session-gated area). Use query strings, not dynamic segments, for admin detail pages (`/admin/packages/edit?id=…`): a `[id]` segment fails the production prerender. Pages that read `useSearchParams` wrap their content in `<Suspense>`. `components/admin/ui.jsx:useAdminData` fetches lists. After a package change, call the server action `app/admin/actions.js:refreshPackagePages()` (it checks the caller is an admin, then `updateTag("packages")`) so public pages update immediately. Booking status labels and date helpers live in `lib/bookings.js`.
- **Reviews UI:** `components/account/ReviewDialog.jsx` (from My bookings), `components/package/Reviews.jsx` (package page, hidden when there are none), `app/admin/reviews/page.js`. Home testimonials come from `components/home/TestimonialsSection.jsx`: featured reviews plus anything in `lib/testimonials.js`. Review data in `lib/data.js` shares the `packages` cache tag, so `refreshPackagePages()` updates it too.
- **SEO:** `app/sitemap.js`, `app/robots.js` (blocks account, admin, auth pages and `/api/`), `app/opengraph-image.js` (default share image; package pages use their cover photo), `metadataBase` in `app/layout.js`, and JSON-LD from `lib/seo.js` via `components/seo/JsonLd.jsx` (TravelAgency on home, TouristTrip on packages). The TouristTrip rating comes only from approved reviews on the page, never from the placeholder `rating_avg`.
- `CallbackProvider` owns the single callback dialog. Client code opens it with `useCallbackRequest().openCallback({ packageSlug, title })`; server components use `<CallbackButton>`.
- `/packages`, `/packages/umrah-hajj` and `/packages/india` share `components/package/PackagesListing.jsx`. URL filters use short keys (`q`, `destination`, `price=15000-40000`, `days=5-8`, `rating`, `sort`, `page`), and `components/package/filters.js:toApiParams()` maps them to API params. Service enquiry forms are generated from each service's `enquiry_fields`.
- `lib/site.js` holds the business facts, nav, `SERVICES_NAV`, `whatsappLink()` and `formatPrice()`. Its service slugs and titles mirror `backend/app/seed_data.py`, so **keep the two in sync**.

### Design system ("earthy resort luxury")
- Tokens live in `app/globals.css` under `@theme`; there is no `tailwind.config.js`. Use the token classes (`cream`, `sand`, `terracotta`, `olive`, `espresso`, `brass`, `ink-muted`, `ease-luxe`, `font-serif`) and helpers (`container-luxe`, `eyebrow`, `rule-brass`, `arch`, `grain`), never raw hex values.
- Motion helpers live in `components/motion/`: `Reveal`, `Stagger`/`StaggerItem`, `CountUp` and `EASE`. `MotionProvider` sets `reducedMotion="user"`, and a global CSS rule disables CSS animations under reduced motion.
- The fixed 80px header is transparent until the page scrolls, because most pages open with a dark hero or `PageHeader`. Pages that start on cream (package detail, and the auth, account and admin pages) are listed in `LIGHT_TOP` in `components/layout/Header.jsx`. A new light-topped page must be added there and needs about 7rem of top padding.

## Product rules

- Browsing never requires login. Only a **booking request** needs an account, and the account must be **verified**, so `POST /bookings` uses `require_verified` (listing and cancelling only need a session). A request starts as `pending`, and an admin confirms or declines it. There is no online payment. Callback, WhatsApp, contact and service enquiries are open to everyone.
- Reviews are allowed only after a confirmed booking whose trip has ended, and appear only after an admin approves them.
- Package categories are `umrah-hajj` (featured) and `india`. Currency is a setting (INR), so format prices with `formatPrice()` and never hardcode it.
