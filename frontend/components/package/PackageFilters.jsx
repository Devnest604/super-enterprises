"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import { DAYS_OPTIONS, PRICE_OPTIONS, RATING_OPTIONS, SORT_OPTIONS } from "./filters";

export default function PackageFilters({ destinations, fixedCategory }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [open, setOpen] = useState(false);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete("page"); // any filter change starts from page 1
    startTransition(() => router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false }));
  };

  // Debounce the free-text search.
  useEffect(() => {
    if ((params.get("q") ?? "") === q) return;
    const t = setTimeout(() => update({ q: q.trim() }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const category = fixedCategory ?? params.get("category") ?? "";
  const destOptions = destinations.filter((d) => !category || d.category === category);
  const active = ["q", "category", "destination", "price", "days", "rating"].filter((k) => params.get(k)).length;

  const select =
    "w-full appearance-none rounded-xl border border-espresso/15 bg-white/70 px-4 py-3 text-[0.95rem] outline-none transition focus:border-terracotta";
  const label = "mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted";

  return (
    <div aria-busy={pending}>
      <div className="flex items-center gap-3 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex items-center gap-2 rounded-full border border-espresso/20 px-5 py-2.5 text-sm font-semibold"
        >
          <SlidersHorizontal size={16} /> Filters {active > 0 && <span className="rounded-full bg-terracotta px-2 text-xs text-cream">{active}</span>}
        </button>
      </div>

      <div className={`${open ? "block" : "hidden"} mt-4 space-y-5 rounded-3xl bg-white/60 p-6 ring-1 ring-espresso/8 lg:mt-0 lg:block`}>
        <div className="flex items-center justify-between">
          <p className="font-serif text-2xl">Refine</p>
          {active > 0 && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                startTransition(() => router.replace(pathname, { scroll: false }));
              }}
              className="flex items-center gap-1 text-sm text-terracotta hover:underline"
            >
              <X size={14} /> Clear all
            </button>
          )}
        </div>

        <label className="block">
          <span className={label}>Search</span>
          <span className="relative block">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="City, destination, package"
              className={`${select} pl-10`}
              type="search"
            />
          </span>
        </label>

        {!fixedCategory && (
          <fieldset>
            <legend className={label}>Journey</legend>
            <div className="grid grid-cols-2 gap-2">
              {[
                ["", "All"],
                ["india", "India"],
                ["international", "International"],
                ["umrah-hajj", "Umrah & Hajj"],
              ].map(([v, l]) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={category === v}
                  onClick={() => update({ category: v, destination: "" })}
                  className={`rounded-xl border px-2 py-2.5 text-sm transition ${category === v ? "border-terracotta bg-terracotta text-cream" : "border-espresso/15 hover:border-terracotta"}`}
                >
                  {l}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <Select label="Destination" className={select} labelClass={label} value={params.get("destination") ?? ""} onChange={(v) => update({ destination: v })}
          options={[{ value: "", label: "All destinations" }, ...destOptions.map((d) => ({ value: d.destination, label: `${d.destination} (${d.count})` }))]} />
        <Select label="Budget per adult" className={select} labelClass={label} value={params.get("price") ?? ""} onChange={(v) => update({ price: v })} options={PRICE_OPTIONS} />
        <Select label="Duration" className={select} labelClass={label} value={params.get("days") ?? ""} onChange={(v) => update({ days: v })} options={DAYS_OPTIONS} />
        <Select label="Rating" className={select} labelClass={label} value={params.get("rating") ?? ""} onChange={(v) => update({ rating: v })} options={RATING_OPTIONS} />
      </div>
    </div>
  );
}

export function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = useTransition();
  return (
    <label className="flex items-center gap-3 text-sm">
      <span className="hidden text-ink-muted sm:inline">Sort by</span>
      <select
        value={params.get("sort") ?? "popular"}
        onChange={(e) => {
          const next = new URLSearchParams(params);
          if (e.target.value === "popular") next.delete("sort");
          else next.set("sort", e.target.value);
          next.delete("page");
          startTransition(() => router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false }));
        }}
        className="rounded-full border border-espresso/15 bg-white/70 px-4 py-2 outline-none focus:border-terracotta"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function Select({ label, labelClass, className, value, onChange, options }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <select className={className} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value + o.label} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
