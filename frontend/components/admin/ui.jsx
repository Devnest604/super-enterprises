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

export function Panel({ title, action, children, className = "" }) {
  return (
    <section className={`rounded-xl border border-slate-200 bg-white p-5 sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="text-base font-semibold text-slate-900">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Badge({ className = "", children }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold ${className}`}>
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

/** A number with a label, for the overview. */
export function StatCard({ label, value, hint, tone = "slate", href }) {
  const tones = {
    slate: "text-slate-900",
    blue: "text-blue-700",
    amber: "text-amber-600",
    green: "text-green-700",
    red: "text-red-600",
  };
  const body = (
    <>
      <p className="text-sm text-slate-600">{label}</p>
      <p className={`mt-1 text-3xl font-semibold tabular-nums ${tones[tone]}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </>
  );
  const cls = "block rounded-xl border border-slate-200 bg-white p-5";
  return href ? (
    <Link href={href} className={`${cls} hover:border-blue-300`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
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
