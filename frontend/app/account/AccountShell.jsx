"use client";

import { LoaderCircle, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuth } from "@/components/auth/AuthProvider";

const TABS = [
  { href: "/account", label: "Profile" },
  { href: "/account/bookings", label: "My bookings" },
];

export default function AccountShell({ children }) {
  const { user, loading, signedOut, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // proxy.js already redirects visitors without a session cookie; this covers
  // expired sessions (→ sign in) and explicit sign-out (→ home).
  useEffect(() => {
    if (!loading && !user) router.replace(signedOut ? "/" : `/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, signedOut, router, pathname]);

  if (loading || !user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center pt-20 text-ink-muted">
        <LoaderCircle className="animate-spin" />
      </div>
    );
  }

  return (
    <section className="container-luxe pb-24 pt-28 sm:pt-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">My account</p>
          <h1 className="mt-2 text-5xl">Hello, {user.name.split(" ")[0]}</h1>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-2 text-sm font-semibold text-ink-muted hover:text-terracotta"
        >
          <LogOut size={16} /> Sign out
        </button>
      </div>
      <nav aria-label="Account" className="mt-8 flex gap-2 border-b border-espresso/10">
        {TABS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            aria-current={pathname === t.href ? "page" : undefined}
            className={`-mb-px border-b-2 px-4 py-3 text-sm font-semibold transition ${pathname === t.href ? "border-terracotta text-espresso" : "border-transparent text-ink-muted hover:text-espresso"}`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <div className="mt-10">{children}</div>
    </section>
  );
}
