"use client";

import { LoaderCircle, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import Button from "@/components/ui/Button";

const TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/leads", label: "Enquiries" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/packages", label: "Packages" },
  { href: "/admin/articles", label: "Guides & news" },
  { href: "/admin/offer", label: "Offer strip" },
  { href: "/admin/currency", label: "Currency rates" },
  { href: "/admin/users", label: "Users" },
];

const isActive = (pathname, href) => (href === "/admin" ? pathname === href : pathname.startsWith(href));

export default function AdminShell({ children }) {
  const { user, loading, signedOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Same guard as AccountShell; the API still checks the admin role on every call.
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

  if (user.role !== "admin") {
    return (
      <section className="container-luxe flex min-h-[70vh] flex-col items-center justify-center pb-24 pt-32 text-center">
        <ShieldAlert size={44} strokeWidth={1.3} className="text-brass" />
        <h1 className="mt-4 text-4xl">Staff only</h1>
        <p className="mt-3 max-w-md text-ink-muted">This area is for the Super Enterprises team. Your account does not have admin access.</p>
        <Button href="/" className="mt-8">
          Back to the website
        </Button>
      </section>
    );
  }

  return (
    <section className="container-luxe pb-24 pt-28 sm:pt-32">
      <p className="eyebrow">Admin</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">Super Enterprises desk</h1>
      <nav aria-label="Admin" className="-mx-4 mt-8 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-espresso/10 px-4 sm:mx-0 sm:px-0">
        {TABS.map((t) => {
          const active = isActive(pathname, t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={`-mb-px shrink-0 border-b-2 px-4 py-3 text-sm font-semibold transition ${active ? "border-terracotta text-espresso" : "border-transparent text-ink-muted hover:text-espresso"}`}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-8">{children}</div>
    </section>
  );
}
