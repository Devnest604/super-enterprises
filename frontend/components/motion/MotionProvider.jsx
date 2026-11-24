"use client";

import { MotionConfig } from "motion/react";

/** Honours the OS "reduce motion" setting for every Motion animation. */
export default function MotionProvider({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
