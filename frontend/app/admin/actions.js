"use server";

import { updateTag } from "next/cache";
import { cookies } from "next/headers";

import { API_URL } from "@/lib/api";

/** True when the caller's own session is an admin's (the API checks it). */
async function callerIsAdmin() {
  const jar = await cookies();
  const res = await fetch(`${API_URL}/auth/me`, { headers: { cookie: jar.toString() }, cache: "no-store" });
  const me = res.ok ? await res.json() : null;
  return me?.role === "admin";
}

/**
 * Expires the cached public package pages right after an admin edit, so the
 * change is visible at once instead of after the cache's few minutes.
 */
export async function refreshPackagePages() {
  if (!(await callerIsAdmin())) return false;
  updateTag("packages");
  return true;
}

/** Same, for the currency exchange page after the rate board is saved. */
export async function refreshCurrencyPage() {
  if (!(await callerIsAdmin())) return false;
  updateTag("currencies");
  return true;
}

/** After the offer strip is saved: every page shows the change at once. */
export async function refreshOfferStrip() {
  if (!(await callerIsAdmin())) return false;
  updateTag("offer");
  return true;
}

/** After a guide or news update is saved or deleted. */
export async function refreshArticles() {
  if (!(await callerIsAdmin())) return false;
  updateTag("articles");
  return true;
}
