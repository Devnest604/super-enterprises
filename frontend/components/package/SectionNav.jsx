"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";

import { scrollToElement } from "@/components/providers/SmoothScroll";

/**
 * Sticky jump-links under the header for the package page's sections.
 * The link for the section being read is underlined.
 */
export default function SectionNav({ sections }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean);
    // The section whose top has most recently passed the line under the sticky bars wins.
    const onScroll = () => {
      let current = els[0]?.id;
      for (const el of els) if (el.getBoundingClientRect().top < 190) current = el.id;
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections]);

  return (
    <nav
      aria-label="Package sections"
      className="sticky top-20 z-20 -mx-5 mt-10 border-b border-espresso/10 bg-cream/90 px-5 backdrop-blur-md sm:mx-0 sm:px-0"
    >
      <ul className="flex gap-1 overflow-x-auto py-1 [scrollbar-width:none]">
        {sections.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToElement(document.getElementById(s.id));
                history.replaceState(null, "", `#${s.id}`);
              }}
              aria-current={active === s.id ? "true" : undefined}
              className={`relative block whitespace-nowrap px-4 py-3.5 text-sm font-semibold transition-colors ${active === s.id ? "text-espresso" : "text-ink-muted hover:text-espresso"}`}
            >
              {s.label}
              {active === s.id && (
                <motion.span layoutId="pkg-nav-line" className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-terracotta" />
              )}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
