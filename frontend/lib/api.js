// Browser: same-origin /api/v1 (rewritten to FastAPI by next.config.mjs), so auth
// cookies are first-party. Server: talk to FastAPI directly.
export const API_URL =
  typeof window === "undefined" ? `${process.env.API_INTERNAL_URL ?? "http://localhost:8000"}/api/v1` : "/api/v1";

export class ApiError extends Error {
  constructor(status, detail) {
    super(typeof detail === "string" ? detail : "Request failed");
    this.status = status;
    this.detail = detail;
  }
}

/** Pydantic 422s arrive as a list; turn them into one readable sentence. */
function readable(detail) {
  if (Array.isArray(detail)) return detail.map((d) => String(d.msg ?? "").replace(/^Value error, /, "")).join(". ");
  return detail;
}

async function request(path, { method = "GET", body, ...init }) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    credentials: "include",
    ...init,
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  return { res, data };
}

let refreshing = null;

/** Refreshes the session once, even if many requests 401 at the same time. */
export function refreshSession() {
  refreshing ??= request("/auth/refresh", { method: "POST" })
    .then(({ res }) => res.ok)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

export async function api(path, options = {}) {
  let { res, data } = await request(path, options);
  // Access tokens last 15 minutes: on 401, refresh once and retry.
  if (res.status === 401 && typeof window !== "undefined" && !path.startsWith("/auth/") && (await refreshSession())) {
    ({ res, data } = await request(path, options));
  }
  if (!res.ok) throw new ApiError(res.status, readable(data?.detail) ?? res.statusText);
  return data;
}
