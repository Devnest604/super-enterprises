"use client";

import { ArrowUp } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { scrollToTop } from "@/components/providers/SmoothScroll";
import { whatsappLink } from "@/lib/site";

/** Floating corner actions: back to top (after scrolling) and WhatsApp. */
export default function WhatsAppButton() {
  const pathname = usePathname();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () =>
      setShowTop(window.scrollY > window.innerHeight * 1.2);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Staff pages have their own sticky controls in that corner.
  if (pathname.startsWith("/admin")) return null;
  return (
    <>
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            initial={{ opacity: 0, y: 12, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.8 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="group fixed bottom-[5.5rem] right-[1.5625rem] z-50 flex h-12 w-12 items-center justify-center rounded-full bg-cream text-espresso shadow-[0_2px_4px_rgba(43,33,27,0.12),0_14px_30px_-10px_rgba(43,33,27,0.5)] ring-1 ring-espresso/10 transition-colors duration-300 hover:bg-espresso hover:text-cream sm:bottom-[6.5rem] sm:right-[2.0625rem]"
          >
            <ArrowUp
              size={20}
              className="transition-transform duration-500 ease-luxe group-hover:-translate-y-0.5"
            />
          </motion.button>
        )}
      </AnimatePresence>
      <a
        href={whatsappLink()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="group fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-8px_rgba(37,211,102,0.6)] transition-transform duration-500 ease-luxe hover:scale-110 sm:bottom-7 sm:right-7"
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-25 motion-reduce:hidden" />
        <svg
          viewBox="0 0 32 32"
          width="28"
          height="28"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M16.04 3C9.4 3 4 8.36 4 14.96c0 2.1.56 4.16 1.62 5.97L4 29l8.3-1.6a12.1 12.1 0 0 0 3.74.59C22.68 28 28 22.64 28 16.04 28 9.4 22.68 3 16.04 3Zm0 22.6c-1.18 0-2.34-.2-3.43-.6l-.49-.18-4.93.95.98-4.8-.2-.5a9.6 9.6 0 0 1-1.42-5.03c0-5.3 4.33-9.6 9.5-9.6 5.25 0 9.5 4.3 9.5 9.6 0 5.27-4.25 10.16-9.5 10.16Zm5.2-7.2c-.28-.14-1.68-.83-1.94-.92-.26-.1-.45-.14-.64.14-.19.28-.73.92-.9 1.11-.16.19-.33.21-.61.07-.28-.14-1.2-.44-2.28-1.4-.84-.75-1.41-1.68-1.58-1.96-.16-.28-.02-.43.12-.57.13-.12.28-.33.42-.5.14-.16.19-.28.28-.47.1-.19.05-.35-.02-.5-.07-.13-.64-1.54-.88-2.1-.23-.56-.47-.48-.64-.49h-.55c-.19 0-.5.07-.75.35-.26.28-.99.97-.99 2.36s1.01 2.74 1.15 2.93c.14.19 1.99 3.04 4.82 4.26.67.29 1.2.46 1.61.59.68.22 1.3.19 1.79.11.55-.08 1.68-.69 1.92-1.35.24-.66.24-1.23.17-1.35-.07-.12-.26-.19-.54-.33Z" />
        </svg>
      </a>
    </>
  );
}
