"use client";

import Lenis from "lenis";
import { useEffect } from "react";

let current = null;

/** Scrolls to the top: smoothly through Lenis when it runs, otherwise natively. */
export function scrollToTop() {
  if (current) current.scrollTo(0);
  else window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

/** Scrolls an element into view below the fixed header (Lenis when it runs). */
export function scrollToElement(el, offset = -150) {
  if (!el) return;
  if (current) current.scrollTo(el, { offset });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
}

export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4) });
    current = lenis;
    let frame;
    const raf = (time) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      current = null;
    };
  }, []);
  return null;
}
