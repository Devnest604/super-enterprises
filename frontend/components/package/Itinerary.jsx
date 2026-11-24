"use client";

import { BedDouble, ChevronDown, MapPin, UtensilsCrossed } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { EASE } from "@/components/motion/Reveal";

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Day-by-day timeline. Each day opens to show its plan, meals and overnight stay. */
export default function Itinerary({ days }) {
  const [open, setOpen] = useState(() => new Set([0]));
  const allOpen = open.size === days.length;
  const toggle = (i) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <div>
      <div className="mb-5 flex justify-end">
        <button
          type="button"
          onClick={() => setOpen(allOpen ? new Set() : new Set(days.map((_, i) => i)))}
          className="text-sm font-semibold text-terracotta underline-offset-4 hover:underline"
        >
          {allOpen ? "Collapse all days" : "Expand all days"}
        </button>
      </div>
      <ol className="relative space-y-4 before:absolute before:bottom-6 before:left-[1.35rem] before:top-6 before:w-px before:bg-espresso/15">
        {days.map((d, i) => {
          const isOpen = open.has(i);
          const panel = `day-${d.day}-panel`;
          return (
            <li key={d.day} className="relative pl-16">
              <span
                className={`absolute left-0 top-3 flex h-11 w-11 flex-col items-center justify-center rounded-full border text-[0.6rem] font-semibold uppercase leading-none tracking-wider transition-colors duration-500 ${isOpen ? "border-terracotta bg-terracotta text-cream" : "border-espresso/20 bg-cream text-ink-muted"}`}
                aria-hidden="true"
              >
                Day
                <span className="mt-0.5 text-sm tracking-normal">{d.day}</span>
              </span>
              <div className={`rounded-3xl transition-colors duration-500 ${isOpen ? "bg-white shadow-[0_20px_45px_-30px_rgba(43,33,27,0.45)] ring-1 ring-espresso/8" : "hover:bg-sand/40"}`}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panel}
                  onClick={() => toggle(i)}
                  className="flex w-full items-start gap-4 px-6 py-5 text-left"
                >
                  <span className="min-w-0 flex-1">
                    <span className="sr-only">Day {d.day}: </span>
                    <span className="block font-serif text-2xl leading-snug">{d.title}</span>
                    {d.city && (
                      <span className="mt-1 flex items-center gap-1.5 text-sm text-ink-muted">
                        <MapPin size={14} className="text-terracotta" /> {d.city}
                      </span>
                    )}
                  </span>
                  <ChevronDown
                    size={20}
                    className={`mt-1.5 shrink-0 text-ink-muted transition-transform duration-500 ease-luxe ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panel}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-6">
                        {d.activities?.length > 0 && (
                          <ul className="space-y-2.5">
                            {d.activities.map((a, n) => (
                              <li key={n} className="flex gap-3">
                                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brass" />
                                {a}
                              </li>
                            ))}
                          </ul>
                        )}
                        {d.description && (
                          <p className={`leading-relaxed text-ink-muted ${d.activities?.length ? "mt-4" : ""}`}>{d.description}</p>
                        )}
                        {(d.meals?.length > 0 || d.stay) && (
                          <div className="mt-5 flex flex-wrap gap-2.5 border-t border-espresso/10 pt-4 text-sm">
                            {d.meals?.length > 0 && (
                              <span className="inline-flex items-center gap-2 rounded-full bg-olive/10 px-3.5 py-1.5 text-olive">
                                <UtensilsCrossed size={14} /> {d.meals.map(cap).join(", ")}
                              </span>
                            )}
                            {d.stay && (
                              <span className="inline-flex items-center gap-2 rounded-full bg-sand/70 px-3.5 py-1.5">
                                <BedDouble size={14} className="text-terracotta" /> {d.stay}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
