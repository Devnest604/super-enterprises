// Server-side data access. Every function is cached ("use cache") so pages can
// be prerendered under cacheComponents. If the API is unreachable, functions
// fall back to empty results so the site still renders (and builds), and that
// fallback is cached for a minute only, so the real data returns quickly.
import { cacheLife, cacheTag } from "next/cache";

import { API_URL } from "./api";

async function get(path) {
  const res = await fetch(`${API_URL}${path}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  return res.json();
}

// Inline profile for failed fetches: retried after a minute. `expire` stays at
// 5 minutes so the entry can still be prerendered (shorter would make it dynamic).
const RETRY_SOON = { stale: 60, revalidate: 60, expire: 300 };

/** Await `promise` inside a "use cache" function, setting its cache life: `life` on success, a minute on failure. */
async function safe(promise, fallback, life) {
  try {
    const value = (await promise) ?? fallback;
    cacheLife(life);
    return value;
  } catch (e) {
    console.error("[data]", e.message);
    cacheLife(RETRY_SOON);
    return fallback;
  }
}

const EMPTY_PAGE = { items: [], total: 0, page: 1, page_size: 12 };

/** `params` is a plain object of API query params (see backend/app/routers/packages.py). */
export async function searchPackages(params = {}) {
  "use cache";
  cacheTag("packages");
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""));
  return safe(get(`/packages?${qs}`), EMPTY_PAGE, "minutes");
}

export async function getPackage(slug) {
  "use cache";
  cacheTag("packages", `package:${slug}`);
  return safe(get(`/packages/${encodeURIComponent(slug)}`), null, "minutes");
}

export async function getPackageSlugs() {
  "use cache";
  cacheTag("packages");
  const page = await safe(get("/packages?page_size=48"), EMPTY_PAGE, "hours");
  return page.items.map((p) => p.slug);
}

export async function getDestinations() {
  "use cache";
  cacheTag("packages");
  return safe(get("/packages/destinations"), [], "hours");
}

export async function getServices() {
  "use cache";
  cacheTag("services");
  return safe(get("/services"), [], "hours");
}

export async function getService(slug) {
  "use cache";
  cacheTag("services", `service:${slug}`);
  return safe(get(`/services/${encodeURIComponent(slug)}`), null, "hours");
}

/** The agency's foreign-exchange board (rupees per unit), edited at /admin/currency. */
export async function getCurrencies() {
  "use cache";
  cacheTag("currencies");
  return safe(get("/currencies"), [], "minutes");
}

/** The seasonal offer strip, or null when none is showing today (the API checks the dates). */
export async function getOfferBanner() {
  "use cache";
  cacheTag("offer");
  return safe(get("/offer-banner"), null, "minutes");
}

/** Published travel guides and news, newest first. `kind` is "guide", "news" or omitted for both. */
export async function getArticles({ kind, limit = 12 } = {}) {
  "use cache";
  cacheTag("articles");
  const qs = new URLSearchParams({ limit: String(limit), ...(kind ? { kind } : {}) });
  return safe(get(`/articles?${qs}`), [], "minutes");
}

export async function getArticle(slug) {
  "use cache";
  cacheTag("articles", `article:${slug}`);
  return safe(get(`/articles/${encodeURIComponent(slug)}`), null, "minutes");
}

// Reviews change when an admin approves one, which also refreshes the
// "packages" tag (app/admin/actions.js), so they share it.
export async function getPackageReviews(slug) {
  "use cache";
  cacheTag("packages", `package:${slug}`);
  return safe(get(`/packages/${encodeURIComponent(slug)}/reviews`), [], "minutes");
}

export async function getFeaturedReviews() {
  "use cache";
  cacheTag("packages");
  return safe(get("/reviews/featured"), [], "minutes");
}

/**
 * The agency's Google rating and its most relevant reviews, live from the
 * Google Places API (New). Needs GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID in
 * frontend/.env.local; returns null without them, and the home page then shows
 * the rating from lib/site.js with links to the Google listing instead.
 * Google's terms require showing each author's name and the Google attribution,
 * which components/home/GoogleReviews.jsx does.
 */
export async function getGoogleReviews() {
  "use cache";
  cacheTag("google-reviews");
  const key = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;
  if (!key || !placeId) {
    cacheLife("days");
    return null;
  }
  return safe(
    (async () => {
      const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=en`, {
        headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "rating,userRatingCount,reviews,googleMapsUri" },
      });
      if (!res.ok) throw new Error(`Google Places ${res.status}`);
      const p = await res.json();
      return {
        rating: p.rating,
        count: p.userRatingCount,
        url: p.googleMapsUri,
        writeUrl: `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`,
        reviews: (p.reviews ?? [])
          .filter((r) => r.text?.text)
          .map((r) => ({
            author: r.authorAttribution?.displayName ?? "Google user",
            authorUrl: r.authorAttribution?.uri,
            rating: r.rating,
            text: r.text.text,
            when: r.relativePublishTimeDescription,
          })),
      };
    })(),
    null,
    "days",
  );
}
