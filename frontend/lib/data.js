// Server-side data access. Every function is cached ("use cache") so pages can
// be prerendered under cacheComponents; the cache refreshes every few minutes.
// List functions fall back to empty results if the API is unreachable, so the
// site still renders (and builds) without the backend.
import { cacheLife, cacheTag } from "next/cache";

import { API_URL } from "./api";

async function get(path) {
  const res = await fetch(`${API_URL}${path}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  return res.json();
}

async function safe(promise, fallback) {
  try {
    return (await promise) ?? fallback;
  } catch (e) {
    console.error("[data]", e.message);
    return fallback;
  }
}

const EMPTY_PAGE = { items: [], total: 0, page: 1, page_size: 12 };

/** `params` is a plain object of API query params (see backend/app/routers/packages.py). */
export async function searchPackages(params = {}) {
  "use cache";
  cacheLife("minutes");
  cacheTag("packages");
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""));
  return safe(get(`/packages?${qs}`), EMPTY_PAGE);
}

export async function getFeaturedPackages(limit = 12) {
  "use cache";
  cacheLife("minutes");
  cacheTag("packages");
  return safe(get(`/packages/featured?limit=${limit}`), []);
}

export async function getPackage(slug) {
  "use cache";
  cacheLife("minutes");
  cacheTag("packages", `package:${slug}`);
  return safe(get(`/packages/${encodeURIComponent(slug)}`), null);
}

export async function getPackageSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag("packages");
  const page = await safe(get("/packages?page_size=48"), EMPTY_PAGE);
  return page.items.map((p) => p.slug);
}

export async function getDestinations() {
  "use cache";
  cacheLife("hours");
  cacheTag("packages");
  return safe(get("/packages/destinations"), []);
}

export async function getServices() {
  "use cache";
  cacheLife("hours");
  cacheTag("services");
  return safe(get("/services"), []);
}

export async function getService(slug) {
  "use cache";
  cacheLife("hours");
  cacheTag("services", `service:${slug}`);
  return safe(get(`/services/${encodeURIComponent(slug)}`), null);
}

// Reviews change when an admin approves one, which also refreshes the
// "packages" tag (app/admin/actions.js), so they share it.
export async function getPackageReviews(slug) {
  "use cache";
  cacheLife("minutes");
  cacheTag("packages", `package:${slug}`);
  return safe(get(`/packages/${encodeURIComponent(slug)}/reviews`), []);
}

export async function getFeaturedReviews() {
  "use cache";
  cacheLife("minutes");
  cacheTag("packages");
  return safe(get("/reviews/featured"), []);
}
