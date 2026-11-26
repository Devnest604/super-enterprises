"use client";

import { ChevronLeft, ChevronRight, LoaderCircle, Search } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { inputClass } from "@/components/forms/fields";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";

/** GETs `path` with `params` (empty values dropped); refetches when they change. */
export function useAdminData(path, params = {}) {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""),
  ).toString();
  const url = qs ? `${path}?${qs}` : path;
  const [state, setState] = useState({ data: null, error: null, url: null });

  const load = useCallback(async () => {
    try {
      const data = await api(url);
      setState({ data, error: null, url });
    } catch (e) {
      setState({ data: null, error: e, url });
    }
  }, [url]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetching from the API when the query changes
    load();
  }, [load]);

  // While a new query loads, keep showing the previous result (dimmed by the caller).
  const setData = (fn) => setState((s) => ({ ...s, data: typeof fn === "function" ? fn(s.data) : fn }));
  return { data: state.data, error: state.error, stale: state.url !== url, reload: load, setData };
}

// The dashboard's card surface: white on the white page, set apart by a hairline and a soft shadow.
export const CARD = "rounded-2xl bg-white p-5 ring-1 ring-slate-200 shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:p-6";

/** The dashboard's basic container. */
export function Panel({ title, action, children, className = "" }) {
  return (
    <section className={`${CARD} ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="text-lg font-medium text-slate-900">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** A small status pill. */
export function Badge({ className = "", children }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>
      {children}
    </span>
  );
}

/** Segmented filter buttons; `options` is [[value, label], …] with "" meaning "all". */
export function FilterPills({ label, value, onChange, options }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-white p-0.5"
    >
      {options.map(([v, text]) => (
        <button
          key={v || "all"}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${value === v ? "bg-blue-700 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

// Colour themes for stat cards: a soft tinted card with a matching icon chip.
const TONES = {
  blue: ["bg-blue-50 ring-blue-100", "bg-blue-600"],
  green: ["bg-emerald-50 ring-emerald-100", "bg-emerald-600"],
  violet: ["bg-violet-50 ring-violet-100", "bg-violet-600"],
  amber: ["bg-amber-50 ring-amber-100", "bg-amber-500"],
  rose: ["bg-rose-50 ring-rose-100", "bg-rose-600"],
  slate: ["bg-slate-50 ring-slate-200", "bg-slate-600"],
};

/**
 * A headline number on a tinted card: label and icon, the figure, and one line
 * of context (often the change vs the previous period).
 */
export function StatCard({ label, value, hint, href, icon: Icon, tone = "slate" }) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-700">{label}</p>
        {Icon && (
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white ${TONES[tone][1]}`}>
            <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="mt-3 text-[2rem] font-semibold leading-none tabular-nums text-slate-900">{value}</p>
      {hint && <div className="mt-3 text-sm">{hint}</div>}
    </>
  );
  const cls = `block rounded-2xl p-5 ring-1 ${TONES[tone][0]}`;
  return href ? (
    <Link href={href} className={`${cls} transition-[filter] hover:brightness-[0.98]`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/** Tabs that split a long page into a few short views; `tabs` is [[value, label], …]. */
export function Tabs({ label, value, onChange, tabs }) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-slate-200">
      {tabs.map(([v, text]) => (
        <button
          key={v}
          type="button"
          role="tab"
          aria-selected={value === v}
          onClick={() => onChange(v)}
          className={`-mb-px shrink-0 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${value === v ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500 hover:text-slate-900"}`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

/** Search box that reports its value after the user pauses typing. */
export function SearchBox({ placeholder, onSearch }) {
  const [value, setValue] = useState("");
  useEffect(() => {
    const t = setTimeout(() => onSearch(value.trim()), 350);
    return () => clearTimeout(t);
  }, [value, onSearch]);
  return (
    <label className="relative block w-full sm:w-72">
      <span className="sr-only">{placeholder}</span>
      <Search
        size={16}
        className="pointer-events-none absolute left-4 top-1/2 mt-0.5 -translate-y-1/2 text-ink-muted"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className={`${inputClass} mt-0 pl-10`}
      />
    </label>
  );
}

export function Pager({ page, pageSize, total, onPage }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <div className="mt-6 flex items-center justify-between text-sm text-ink-muted">
      <span>
        Page {page} of {pages} · {total} in all
      </span>
      <div className="flex gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
}

/** Loading / error / empty states around a list. */
export function ListState({ data, error, reload, empty, children }) {
  if (error) {
    return (
      <div className="rounded-[2rem] bg-white p-10 text-center ring-1 ring-espresso/8">
        <p className="text-ink-muted">
          {error.status === 403 ? "Your account does not have admin access." : "Could not load this list."}
        </p>
        <Button type="button" variant="outline" className="mt-5" onClick={reload}>
          Try again
        </Button>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="flex justify-center py-16 text-ink-muted" aria-busy="true">
        <LoaderCircle className="animate-spin" />
      </div>
    );
  }
  const items = Array.isArray(data) ? data : data.items;
  if (items.length === 0)
    return <p className="rounded-[2rem] bg-white p-10 text-center text-ink-muted ring-1 ring-espresso/8">{empty}</p>;
  return children;
}

export const dateTime = (iso) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });

export const IMAGE_HOSTS = ["images.unsplash.com", "res.cloudinary.com"]; // = next.config.mjs remotePatterns

/** URL slug from a title (package and article editors). */
export const slugify = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
