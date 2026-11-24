"use client";

import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";

import { EASE } from "@/components/motion/Reveal";

/** items: [{ key, title, meta?, body }] — one panel open at a time. */
export default function Accordion({ items, defaultOpen = 0, numbered = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();

  return (
    <div className="divide-y divide-espresso/10 border-y border-espresso/10">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.key ?? i}>
            <h3>
              <button
                type="button"
                id={`${id}-h-${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-p-${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="group flex w-full items-center gap-5 py-5 text-left"
              >
                {numbered && (
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition-colors duration-500 ${isOpen ? "border-terracotta bg-terracotta text-cream" : "border-espresso/20 text-ink-muted"}`}>
                    {item.meta}
                  </span>
                )}
                <span className="flex-1 font-serif text-2xl transition-colors group-hover:text-terracotta">{item.title}</span>
                <Plus size={20} className={`shrink-0 text-terracotta transition-transform duration-500 ease-luxe ${isOpen ? "rotate-45" : ""}`} />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`${id}-p-${i}`}
                  role="region"
                  aria-labelledby={`${id}-h-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="overflow-hidden"
                >
                  <div className={`pb-6 text-ink-muted ${numbered ? "pl-16" : ""}`}>{item.body}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
