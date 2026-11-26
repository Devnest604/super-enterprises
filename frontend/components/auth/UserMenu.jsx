"use client";

import { ChevronDown, LayoutDashboard, LogOut, Luggage, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import Button from "@/components/ui/Button";

import { useAuth } from "./AuthProvider";

const AUTH_PAGES = /^\/(login|signup|verify-email|forgot-password|reset-password)(\/|$)/;

/** Header control: "Sign in" for visitors, an account dropdown for members. */
export default function UserMenu({ overHero, mobile = false, onNavigate }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const signOut = async () => {
    onNavigate?.();
    await logout();
    if (pathname.startsWith("/account") || pathname.startsWith("/admin")) router.replace("/");
  };

  if (loading) return <span className={mobile ? "block h-12" : "inline-block h-10 w-24"} aria-hidden="true" />;

  if (!user) {
    // Come back here after signing in — except from the home page or another auth page.
    const href = pathname === "/" || AUTH_PAGES.test(pathname) ? "/login" : `/login?next=${encodeURIComponent(pathname)}`;
    return (
      <Button size={mobile ? "md" : "sm"} variant={overHero ? "light" : "outline"} href={href} onClick={onNavigate} className={mobile ? "w-full" : ""}>
        Sign in
      </Button>
    );
  }

  const links = [
    { href: "/account", label: "My account", icon: UserRound },
    { href: "/account/bookings", label: "My bookings", icon: Luggage },
    ...(user.role === "admin" ? [{ href: "/admin", label: "Admin dashboard", icon: LayoutDashboard }] : []),
  ];

  if (mobile) {
    return (
      <div className="space-y-1 rounded-2xl bg-sand/50 p-3">
        <p className="px-2 pb-1 text-xs text-ink-muted">Signed in as {user.name.split(" ")[0]}</p>
        {links.map(({ href, label, icon: I }) => (
          <Link key={href} href={href} onClick={onNavigate} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-cream">
            <I size={16} /> {label}
          </Link>
        ))}
        <button type="button" onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-cream">
          <LogOut size={16} /> Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="group relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-label={`Account menu for ${user.name}`}
        className={`flex h-10 items-center gap-2 rounded-full border px-3 text-sm font-semibold transition ${overHero ? "border-cream/40" : "border-espresso/20"}`}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-terracotta text-xs text-cream">
          {user.name.trim()[0]?.toUpperCase()}
        </span>
        <span className="hidden max-w-24 truncate xl:inline">{user.name.split(" ")[0]}</span>
        <ChevronDown size={14} className="transition-transform duration-300 group-hover:rotate-180" />
      </button>
      <div className="invisible absolute right-0 top-full w-56 translate-y-2 pt-3 opacity-0 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-300 ease-luxe group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
        <div className="rounded-2xl border border-espresso/10 bg-cream p-2 text-espresso shadow-xl">
          {links.map(({ href, label, icon: I }) => (
            <Link key={href} href={href} className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm hover:bg-sand/70 hover:text-terracotta">
              <I size={16} /> {label}
            </Link>
          ))}
          <button type="button" onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm hover:bg-sand/70 hover:text-terracotta">
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
