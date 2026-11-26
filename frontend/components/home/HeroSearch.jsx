"use client";

import { CalendarDays, ChevronLeft, ChevronRight, ChevronDown, MapPin, Minus, Plus, Search, Users } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { EASE } from "@/components/motion/Reveal";
import { buttonClass } from "@/components/ui/Button";
import { IMG } from "@/lib/images";
import { istDate, saveTrip } from "@/lib/trip";

const JOURNEYS = [
  { value: "", label: "All journeys", blurb: "Every package we offer", image: "travelFlatlay" },
  { value: "india", label: "India holidays", blurb: "Kerala, Kashmir, Rajasthan, Goa", image: "keralaHouseboat" },
  { value: "international", label: "International", blurb: "Dubai, Singapore, Bali, Turkey", image: "dubai" },
  { value: "umrah-hajj", label: "Umrah & Hajj", blurb: "Guided pilgrimages", image: "makkah" },
];

const DURATIONS = [
  { label: "Any length", value: "" },
  { label: "1–4 days", value: "1-4" },
  { label: "5–8 days", value: "5-8" },
  { label: "9+ days", value: "9-" },
];

const CATEGORY_LABEL = { india: "India", international: "International", "umrah-hajj": "Umrah & Hajj" };
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

const fmtDay = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

/** One open panel at a time; clicking outside or pressing Escape closes it. */
function usePanels() {
  const [open, setOpen] = useState(null);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(null);
    const onKey = (e) => e.key === "Escape" && setOpen(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return { open, setOpen, ref, toggle: (name) => setOpen((o) => (o === name ? null : name)) };
}

/** The floating box under (or above) a field. */
function Panel({ show, id, className = "", children }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          id={id}
          initial={{ opacity: 0, y: 6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.98 }}
          transition={{ duration: 0.35, ease: EASE }}
          className={`absolute left-0 z-40 max-md:right-0 max-md:top-full max-md:mt-2 max-md:w-auto max-md:origin-top md:bottom-full md:mb-3 md:origin-bottom rounded-3xl border border-espresso/10 bg-cream p-3 text-espresso shadow-[0_2px_6px_rgba(43,33,27,0.1),0_30px_60px_-20px_rgba(43,33,27,0.55)] ${className}`}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const fieldBox = "min-w-0 rounded-[1.25rem] transition-colors duration-200 md:relative md:rounded-full";
const label = "block text-xs font-semibold text-brass-deep";
const trigger = "flex w-full items-center justify-between gap-2 py-1 text-left text-base text-espresso outline-none";

/**
 * Home page trip search: where, which kind of journey, when (with how long)
 * and how many travellers. Each field opens its own animated box. Date and
 * travellers are saved for the booking form (lib/trip.js).
 */
export default function HeroSearch({ destinations = [] }) {
  const router = useRouter();
  const { open, setOpen, ref, toggle } = usePanels();
  const ids = { where: useId(), journey: useId(), when: useId(), who: useId() };
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [days, setDays] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);

  const suggestions = useMemo(() => {
    const term = q.trim().toLowerCase();
    return destinations.filter((d) => !term || d.destination.toLowerCase().includes(term)).slice(0, 6);
  }, [q, destinations]);

  const journey = JOURNEYS.find((j) => j.value === category) ?? JOURNEYS[0];
  const durationLabel = DURATIONS.find((d) => d.value === days)?.label;
  const whenText = date ? `${fmtDay(date)}${days ? ` · ${durationLabel}` : ""}` : days ? durationLabel : "Any date";
  const whoText = `${adults} adult${adults > 1 ? "s" : ""}${children ? `, ${children} child${children > 1 ? "ren" : ""}` : ""}`;

  const submit = (e) => {
    e.preventDefault();
    saveTrip({ date, adults, children });
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (days) params.set("days", days);
    const base = category ? `/packages/${category}` : "/packages";
    router.push(params.size ? `${base}?${params}` : base);
  };

  const active = (name) => (open === name ? "bg-white shadow-[0_8px_24px_-12px_rgba(43,33,27,0.4)]" : "hover:bg-white/60");

  return (
    <form
      ref={ref}
      onSubmit={submit}
      role="search"
      className="relative mt-8 grid max-w-5xl grid-cols-2 gap-1 rounded-[1.75rem] bg-cream/95 p-2 text-espresso shadow-[0_1px_2px_rgba(43,33,27,0.12),0_12px_32px_-12px_rgba(43,33,27,0.5)] md:mt-10 md:grid-cols-[1.3fr_1fr_1.15fr_1fr_auto] md:rounded-full"
    >
      {/* Where to: free text with destination suggestions */}
      <div className={`${fieldBox} col-span-2 px-4 py-2 md:col-span-1 md:px-5 md:py-2.5 ${active("where")}`}>
        <label className={label} htmlFor={`${ids.where}-input`}>
          Where to
        </label>
        <input
          id={`${ids.where}-input`}
          className="w-full bg-transparent py-1 text-base outline-none placeholder:text-ink-muted"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen("where");
          }}
          onFocus={() => setOpen("where")}
          placeholder="Kerala, Dubai, Makkah…"
          autoComplete="off"
          role="combobox"
          aria-expanded={open === "where" && suggestions.length > 0}
          aria-controls={ids.where}
        />
        <Panel show={open === "where" && suggestions.length > 0} id={ids.where} className="w-72">
          <p className="px-3 pb-1 pt-1 text-xs font-semibold text-ink-muted">{q.trim() ? "Matching destinations" : "Popular destinations"}</p>
          <ul role="listbox">
            {suggestions.map((d, n) => (
              <motion.li key={d.category + d.destination} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: n * 0.03, ease: EASE }}>
                <button
                  type="button"
                  role="option"
                  aria-selected={q === d.destination}
                  onClick={() => {
                    setQ(d.destination);
                    setCategory(d.category);
                    setOpen(null);
                  }}
                  className="group flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition-colors hover:bg-white"
                >
                  <MapPin size={16} className="shrink-0 text-olive transition-colors group-hover:text-terracotta" />
                  <span className="flex-1">{d.destination}</span>
                  <span className="text-xs text-ink-muted">{CATEGORY_LABEL[d.category]}</span>
                </button>
              </motion.li>
            ))}
          </ul>
        </Panel>
      </div>

      {/* Journey type */}
      <div className={`${fieldBox} px-4 py-2 md:border-l md:px-5 md:py-2.5 md:border-espresso/10 ${active("journey")}`}>
        <span className={label}>Journey</span>
        <button type="button" className={trigger} onClick={() => toggle("journey")} aria-expanded={open === "journey"} aria-controls={ids.journey}>
          <span className="truncate">{journey.label}</span>
          <ChevronDown size={16} className={`shrink-0 text-ink-muted transition-transform duration-500 ease-luxe ${open === "journey" ? "rotate-180" : ""}`} />
        </button>
        <Panel show={open === "journey"} id={ids.journey} className="w-80">
          <div role="listbox" aria-label="Journey" className="flex flex-col gap-1">
            {JOURNEYS.map((j, n) => (
              <motion.button
                key={j.label}
                type="button"
                role="option"
                aria-selected={category === j.value}
                onClick={() => {
                  setCategory(j.value);
                  setOpen(null);
                }}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 + n * 0.04, duration: 0.35, ease: EASE }}
                className={`group flex items-center gap-3 rounded-2xl p-2 pr-3 text-left transition-colors ${category === j.value ? "bg-white ring-1 ring-terracotta/40" : "hover:bg-white"}`}
              >
                <span className="relative h-11 w-12 shrink-0 overflow-hidden rounded-xl">
                  <Image src={IMG[j.image]} alt="" fill sizes="48px" className="object-cover transition-transform duration-700 ease-luxe" />
                </span>
                <span>
                  <span className="block font-serif text-lg leading-tight">{j.label}</span>
                  <span className="block text-xs text-ink-muted">{j.blurb}</span>
                </span>
              </motion.button>
            ))}
          </div>
        </Panel>
      </div>

      {/* When: travel date + trip length */}
      <div className={`${fieldBox} px-4 py-2 md:border-l md:px-5 md:py-2.5 md:border-espresso/10 ${active("when")}`}>
        <span className={label}>When &amp; how long</span>
        <button type="button" className={trigger} onClick={() => toggle("when")} aria-expanded={open === "when"} aria-controls={ids.when}>
          <span className={`truncate ${date || days ? "" : "text-ink-muted"}`}>{whenText}</span>
          <CalendarDays size={16} className="shrink-0 text-ink-muted" />
        </button>
        <Panel show={open === "when"} id={ids.when} className="w-[21rem] md:-left-12">
          <Calendar value={date} onChange={setDate} />
          <div className="mt-3 border-t border-espresso/10 px-1 pt-3">
            <p className="text-xs font-semibold text-ink-muted">Trip length</p>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {DURATIONS.map((d) => (
                <button
                  key={d.label}
                  type="button"
                  aria-pressed={days === d.value}
                  onClick={() => setDays(d.value)}
                  className={`rounded-xl px-1 py-2 text-xs font-semibold transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-300 ${days === d.value ? "bg-espresso text-cream shadow-md" : "bg-white ring-1 ring-espresso/10 hover:ring-terracotta"}`}
                >
                  {d.label}
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between">
              <button type="button" className="text-sm font-semibold text-ink-muted underline-offset-4 hover:underline" onClick={() => { setDate(""); setDays(""); }}>
                Clear
              </button>
              <button type="button" className={buttonClass({ size: "sm" })} onClick={() => setOpen(null)}>
                Done
              </button>
            </div>
          </div>
        </Panel>
      </div>

      {/* Travellers */}
      <div className={`${fieldBox} px-4 py-2 md:border-l md:px-5 md:py-2.5 md:border-espresso/10 ${active("who")}`}>
        <span className={label}>Travellers</span>
        <button type="button" className={trigger} onClick={() => toggle("who")} aria-expanded={open === "who"} aria-controls={ids.who}>
          <span className="truncate">{whoText}</span>
          <Users size={16} className="shrink-0 text-ink-muted" />
        </button>
        <Panel show={open === "who"} id={ids.who} className="w-72 md:left-auto md:right-0">
          <Counter label="Adults" hint="12 years and over" value={adults} min={1} max={20} onChange={setAdults} />
          <Counter label="Children" hint="Under 12" value={children} min={0} max={10} onChange={setChildren} />
          <div className="mt-2 flex justify-end px-1">
            <button type="button" className={buttonClass({ size: "sm" })} onClick={() => setOpen(null)}>
              Done
            </button>
          </div>
        </Panel>
      </div>

      <button type="submit" className={buttonClass({ size: "lg", className: "px-6 md:px-8" })}>
        <Search size={18} /> Search
      </button>
    </form>
  );
}

function Counter({ label: name, hint, value, min, max, onChange }) {
  const btn =
    "flex h-9 w-9 items-center justify-center rounded-full bg-white ring-1 ring-espresso/15 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-300 hover:ring-terracotta hover:text-terracotta active:scale-90 disabled:opacity-35 disabled:pointer-events-none";
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl px-3 py-3">
      <span>
        <span className="block font-semibold">{name}</span>
        <span className="block text-xs text-ink-muted">{hint}</span>
      </span>
      <span className="flex items-center gap-3">
        <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`Fewer ${name.toLowerCase()}`}>
          <Minus size={15} />
        </button>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="w-6 text-center font-serif text-2xl tabular-nums"
            aria-live="polite"
          >
            {value}
          </motion.span>
        </AnimatePresence>
        <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`More ${name.toLowerCase()}`}>
          <Plus size={15} />
        </button>
      </span>
    </div>
  );
}

/** Month calendar from tomorrow to two years ahead (the same window the booking form accepts). */
function Calendar({ value, onChange }) {
  const min = istDate(1);
  const max = istDate(730);
  const start = value || min;
  const [view, setView] = useState(() => ({ y: Number(start.slice(0, 4)), m: Number(start.slice(5, 7)) - 1 }));
  const [dir, setDir] = useState(1);

  const iso = (d) => `${view.y}-${String(view.m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const monthKey = `${view.y}-${String(view.m + 1).padStart(2, "0")}`;
  const lead = (new Date(view.y, view.m, 1).getDay() + 6) % 7; // Monday-first
  const count = new Date(view.y, view.m + 1, 0).getDate();
  const canPrev = monthKey > min.slice(0, 7);
  const canNext = monthKey < max.slice(0, 7);
  const shift = (d) => {
    setDir(d);
    setView(({ y, m }) => ({ y: y + Math.floor((m + d) / 12), m: (m + d + 12) % 12 }));
  };
  const title = new Date(view.y, view.m, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  const nav = "flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white disabled:opacity-30 disabled:pointer-events-none";
  return (
    <div className="px-1">
      <div className="flex items-center justify-between">
        <button type="button" className={nav} onClick={() => shift(-1)} disabled={!canPrev} aria-label="Previous month">
          <ChevronLeft size={18} />
        </button>
        <p className="font-serif text-xl" aria-live="polite">
          {title}
        </p>
        <button type="button" className={nav} onClick={() => shift(1)} disabled={!canNext} aria-label="Next month">
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="mt-2 grid grid-cols-7 text-center text-[0.7rem] font-semibold text-ink-muted">
        {WEEKDAYS.map((d) => (
          <span key={d} className="py-1">
            {d}
          </span>
        ))}
      </div>
      <div className="relative overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            key={monthKey}
            custom={dir}
            initial={{ opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="grid grid-cols-7 gap-0.5"
          >
            {Array.from({ length: lead }, (_, n) => (
              <span key={`b${n}`} />
            ))}
            {Array.from({ length: count }, (_, n) => {
              const day = iso(n + 1);
              const disabled = day < min || day > max;
              const selected = day === value;
              return (
                <button
                  key={day}
                  type="button"
                  disabled={disabled}
                  aria-pressed={selected}
                  aria-label={fmtDay(day)}
                  onClick={() => onChange(selected ? "" : day)}
                  className={`h-9 rounded-full text-sm tabular-nums transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-200 ${
                    selected ? "scale-105 bg-terracotta font-semibold text-cream shadow-md" : "hover:bg-white hover:ring-1 hover:ring-terracotta/40"
                  } disabled:text-espresso/25 disabled:hover:bg-transparent disabled:hover:ring-0`}
                >
                  {n + 1}
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
