"use client";

import { ExternalLink, LoaderCircle, LogOut, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { isActive, NAV_GROUPS, navItemFor } from "@/components/admin/nav";
import { useAuth } from "@/components/auth/AuthProvider";

const ROLE_LABEL = { admin: "Admin", staff: "Employee" };

/**
 * The dashboard frame: a white left column of sections and a top bar, in the
 * plain white-and-blue `.dash` style (globals.css). Admins get the admin
 * dashboard; employees ("staff") get the Work section only.
 */
export default function AdminShell({ children }) {
  const { user, loading, signedOut, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Same guard as AccountShell; the API still checks the role on every call.
  useEffect(() => {
    if (!loading && !user) router.replace(signedOut ? "/" : `/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, signedOut, router, pathname]);

  // Dialogs render outside this tree, so the dashboard style goes on <body>.
  useEffect(() => {
    document.body.classList.add("dash");
    return () => document.body.classList.remove("dash");
  }, []);

  if (loading || !user) {
    return (
      <div className="dash flex min-h-screen items-center justify-center text-slate-500">
        <LoaderCircle className="animate-spin" />
      </div>
    );
  }

  const isAdmin = user.role === "admin";
  if (!isAdmin && user.role !== "staff") {
    return (
      <Blocked
        title="Staff only"
        text="This area is for the Super Enterprises team. Your account does not have access."
      />
    );
  }

  const item = navItemFor(pathname);
  const groups = NAV_GROUPS.filter((g) => isAdmin || !g.adminOnly);
  const label = (i) => (!isAdmin && i.staffLabel) || i.label;

  const signOut = async () => {
    await logout();
    router.replace("/");
  };

  return (
    <div className="dash min-h-screen lg:flex">
      <aside className="border-b border-slate-200 bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-4 lg:block lg:py-5">
          <Link href="/admin" className="block">
            <span className="block text-base font-bold text-slate-900">Super Enterprises</span>
            <span className="block text-xs font-medium text-blue-700">
              {isAdmin ? "Admin dashboard" : "Employee dashboard"}
            </span>
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="flex items-center gap-1.5 text-sm text-slate-600 lg:hidden"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>

        <nav
          aria-label="Dashboard"
          className="flex gap-1 overflow-x-auto px-3 pb-3 lg:block lg:flex-1 lg:space-y-5 lg:overflow-y-auto lg:pb-5"
        >
          {groups.map((g) => (
            <div key={g.label} className="flex gap-1 lg:block">
              <p className="hidden px-3 pb-1.5 text-[0.7rem] font-semibold uppercase tracking-wider text-slate-500 lg:block">
                {g.label}
              </p>
              {g.items.map((i) => {
                const active = isActive(pathname, i.href) && navItemFor(pathname)?.href === i.href;
                const Icon = i.icon;
                return (
                  <Link
                    key={i.href}
                    href={i.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors lg:w-full ${active ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"}`}
                  >
                    <Icon size={18} strokeWidth={1.9} className={active ? "text-blue-700" : "text-slate-500"} />
                    {label(i)}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="hidden border-t border-slate-200 p-4 lg:block">
          <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
          <p className="text-xs text-slate-500">{ROLE_LABEL[user.role]}</p>
          <div className="mt-3 flex items-center justify-between text-sm">
            <Link href="/" className="flex items-center gap-1.5 text-slate-600 hover:text-blue-700">
              <ExternalLink size={14} /> Website
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="flex items-center gap-1.5 text-slate-600 hover:text-blue-700"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1 lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <h1 className="text-lg text-slate-900">{item ? label(item) : "Dashboard"}</h1>
          <p className="hidden text-sm text-slate-500 sm:block">
            {user.name} · {ROLE_LABEL[user.role]}
          </p>
        </header>
        <div className="px-5 py-6 sm:px-8">
          {item?.adminOnly && !isAdmin ? (
            <Blocked title="Admins only" text="Ask an admin if you need something changed here." inline />
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  );
}

function Blocked({ title, text, inline = false }) {
  return (
    <section
      className={`dash flex flex-col items-center justify-center px-6 text-center ${inline ? "py-20" : "min-h-screen"}`}
    >
      <ShieldAlert size={40} strokeWidth={1.5} className="text-blue-700" />
      <h2 className="mt-4 text-2xl">{title}</h2>
      <p className="mt-2 max-w-md text-slate-600">{text}</p>
      {!inline && (
        <Link
          href="/"
          className="mt-6 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Back to the website
        </Link>
      )}
    </section>
  );
}
