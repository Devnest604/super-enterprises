"use client";

import { usePathname } from "next/navigation";

/** Renders the website's own chrome (offer strip, header, footer, floating buttons,
 * smooth scrolling) everywhere except the dashboard, which has its own layout. */
export default function SiteOnly({ children }) {
  const pathname = usePathname();
  return pathname?.startsWith("/admin") ? null : children;
}
