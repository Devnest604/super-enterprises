import { NextResponse } from "next/server";

// Optimistic check only: `se_session` is a non-secret hint cookie set by the API
// at sign-in. Real authorisation happens in FastAPI on every request.
export function proxy(request) {
  if (request.cookies.get("se_session")) return NextResponse.next();
  const url = new URL("/login", request.url);
  url.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/account/:path*", "/admin/:path*"],
};
