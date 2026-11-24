"use client";

import { motion, useReducedMotion } from "motion/react";

import { EASE } from "./Reveal";

/**
 * The site's signature entrance: an arch-framed photo is unveiled from the
 * bottom up as it scrolls into view, while the photo settles from a slight zoom.
 * Pass the frame classes (e.g. "arch relative aspect-[4/5]") as className.
 */
export default function ArchReveal({ children, className = "", delay = 0 }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  const viewport = { once: true, margin: "0px 0px -15% 0px" };
  return (
    <motion.div
      className={className}
      initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={viewport}
      transition={{ duration: 1.4, ease: EASE, delay }}
    >
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.18 }}
        whileInView={{ scale: 1 }}
        viewport={viewport}
        transition={{ duration: 1.8, ease: EASE, delay }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
