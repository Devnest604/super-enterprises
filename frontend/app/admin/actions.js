"use server";

import { updateTag } from "next/cache";
import { cookies } from "next/headers";

import { API_URL } from "@/lib/api";

/**
 * Expires the cached public package pages right after an admin edit, so the
 * change is visible at once instead of after the cache's few minutes.
 * Only admins may trigger it: the API checks the caller's own session.
 */
export async function refreshPackagePages() {
  const jar = await cookies();
  const res = await fetch(`${API_URL}/auth/me`, { headers: { cookie: jar.toString() }, cache: "no-store" });
  const me = res.ok ? await res.json() : null;
  if (me?.role !== "admin") return false;
  updateTag("packages");
  return true;
}
