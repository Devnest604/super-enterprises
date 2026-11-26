"use client";

// Scroll helpers. The page uses the browser's own scrolling (no smoothing library),
// so these only animate when the visitor asks to jump somewhere.
const behavior = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

/** Scrolls to the top of the page. */
export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: behavior() });
}

/** Scrolls an element into view below the fixed header and sticky bars. */
export function scrollToElement(el, offset = -150) {
  if (!el) return;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: behavior() });
}
