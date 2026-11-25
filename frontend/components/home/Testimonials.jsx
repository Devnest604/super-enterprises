"use client";

import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { EASE } from "@/components/motion/Reveal";

/** Carousel of `items` ({ quote, name, trip }); see TestimonialsSection for where they come from. */
export default function Testimonials({ items }) {
  const [i, setI] = useState(0);
  if (!items.length) return null;
  const t = items[i];
  const go = (d) => setI((i + d + items.length) % items.length);

  return (
    <section className="py-20 sm:py-28" aria-roledescription="carousel" aria-label="Traveller testimonials">
      <div className="container-luxe max-w-4xl text-center">
        <p className="eyebrow">Words from our travellers</p>
        <Quote size={40} className="mx-auto mt-8 text-brass" strokeWidth={1.2} />
        <AnimatePresence mode="wait">
          <motion.figure
            key={i}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <blockquote className={`mt-6 font-serif leading-snug ${t.quote.length > 220 ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl"}`}>{t.quote}</blockquote>
            <figcaption className="mt-8 text-sm uppercase tracking-[0.2em] text-ink-muted">
              {t.name} · {t.trip}
            </figcaption>
          </motion.figure>
        </AnimatePresence>
        {items.length > 1 && (
          <div className="mt-10 flex justify-center gap-3">
            <button type="button" onClick={() => go(-1)} aria-label="Previous" className="rounded-full border border-espresso/20 p-3 hover:border-terracotta hover:text-terracotta">
              <ChevronLeft size={18} />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next" className="rounded-full border border-espresso/20 p-3 hover:border-terracotta hover:text-terracotta">
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
