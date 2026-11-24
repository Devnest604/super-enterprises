# Super Enterprises — Travel Website

New website for Super Enterprises, Udupi (tours & travels since 1991).

- `frontend/`: Next.js 16 (JavaScript, App Router) + Tailwind CSS 4
- `backend/`: FastAPI + Beanie (MongoDB Atlas)

## First-time setup

1. **MongoDB Atlas.** Create a free cluster at <https://www.mongodb.com/atlas>, add a database user, allow your IP under Network Access, and copy the Python connection string.
2. **Backend**
   ```powershell
   cd backend
   Copy-Item .env.example .env   # then set MONGODB_URI and JWT_SECRET (see comments in the file)
   python -m venv .venv
   .\.venv\Scripts\python -m pip install -r requirements.txt
   .\.venv\Scripts\python -m scripts.seed      # loads the 9 services + placeholder packages
   ```
3. **Frontend**
   ```powershell
   cd frontend
   Copy-Item .env.example .env.local
   npm install
   ```

## Run

| What | Command (from repo root) | URL |
|---|---|---|
| API | `backend\.venv\Scripts\python -m uvicorn app.main:app --reload --app-dir backend` | http://localhost:8000/docs |
| Website | `npm --prefix frontend run dev` | http://localhost:3000 |

## Tests & checks

```powershell
cd backend; .\.venv\Scripts\python -m pytest            # needs MongoDB; skipped if unreachable
cd frontend; npm run lint; npm run build
```

## Admin dashboard

The staff dashboard is at http://localhost:3000/admin. To give someone access, they first sign up on the website; then run:

```powershell
cd backend
.\.venv\Scripts\python -m scripts.make_admin owner@example.com            # add --revoke to remove access
```

They must sign out and in again. From the dashboard, staff can confirm, decline or cancel booking requests (the customer is emailed, with an optional note), work through enquiries (callbacks, contact messages, service enquiries), create and edit packages (drafts, publish, archive), publish or hide traveller reviews (and feature good ones on the home page) and see customer accounts.

Travellers can review a package from My bookings once a confirmed trip has ended. Reviews appear only after staff publish them, and published reviews set the package's star rating. Package photos are image links from `images.unsplash.com` or `res.cloudinary.com`.

## Search engines and sharing

Set `SITE_URL` in `frontend/.env.local` to the public address (for example `https://superenterprisesudupi.com`) before going live. It is used by `/sitemap.xml`, `/robots.txt`, canonical links, the share image and the structured data that search engines read.

## Email

Without `SMTP_*` settings in `backend/.env`, all emails (verification, password reset, booking confirmations and agency alerts) are **printed in the API terminal** instead of being sent. Open the link from there to test.

To send real emails, fill in `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` and `SMTP_FROM` in `backend/.env` (`.env.example` lists the settings for Gmail, Yahoo and Brevo; Gmail and Yahoo need an **app password**). Then check them and restart the API:

```powershell
cd backend
.\.venv\Scripts\python -m scripts.test_email you@example.com
```

`NOTIFY_EMAIL` is the agency inbox that is alerted about new booking requests, cancellations and enquiries.

## Content status

Contact details and the 9 services are real. **All packages, prices and ratings in `backend/app/seed_data.py` are placeholders** until the agency supplies real ones.
