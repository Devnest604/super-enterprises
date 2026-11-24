"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Check, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import Button from "@/components/ui/Button";
import { IMG } from "@/lib/images";

// After a visitor has spent a while on the site, invite them to sign in.
// Shown to signed-out visitors only, never on the auth, account or admin pages,
// and at most once every few days per browser.
const DELAY_MS = 30_000;
const SNOOZE_DAYS = 3;
const KEY = "se:signin-nudge";
const QUIET = /^\/(login|signup|account|admin|verify-email|forgot-password|reset-password)(\/|$)/;

const PERKS = [
  "Member offers and discounts on our packages",
  "Fuller day-by-day itineraries and travel tips",
  "Send booking requests and track them in one place",
];

function snoozed() {
  try {
    const at = Number(localStorage.getItem(KEY));
    return at > 0 && Date.now() - at < SNOOZE_DAYS * 86_400_000;
  } catch {
    return false;
  }
}

function snooze() {
  try {
    localStorage.setItem(KEY, String(Date.now()));
  } catch {
    // Storage unavailable: the invitation may simply show again next visit.
  }
}

export default function SignInNudge() {
  const { user, loading, openAuth } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const eligible = !loading && !user && !QUIET.test(pathname);

  // The timer keeps running across page changes (this lives in the root layout)
  // and only stops when the visitor signs in or lands on a quiet page.
  useEffect(() => {
    if (!eligible || snoozed()) return;
    let timer;
    const tryOpen = () => {
      // Don't stack on top of another dialog (callback, booking, sign-in); try again shortly.
      if (document.querySelector('[role="dialog"]')) {
        timer = setTimeout(tryOpen, 10_000);
        return;
      }
      snooze();
      setOpen(true);
    };
    timer = setTimeout(tryOpen, DELAY_MS);
    return () => clearTimeout(timer);
  }, [eligible]);

  const go = (mode) => {
    setOpen(false);
    openAuth({ mode, reason: "Members get special offers and fuller itineraries. Browsing stays free for everyone." });
  };

  return (
    <Dialog.Root open={open && eligible} onOpenChange={setOpen}>
      <AnimatePresence>
        {open && eligible && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-[60] bg-espresso/60 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount>
              <motion.div
                className="fixed left-1/2 top-1/2 z-[61] grid max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-hidden overflow-y-auto rounded-[2rem] bg-cream shadow-2xl sm:grid-cols-[0.9fr_1.1fr]"
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.97 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="relative hidden min-h-full sm:block">
                  <Image src={IMG.bali} alt="" fill sizes="320px" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-espresso/70 via-espresso/10 to-transparent" />
                  <p className="absolute bottom-6 left-6 right-6 font-serif text-2xl leading-snug text-cream">
                    Holidays planned by people who know you.
                  </p>
                </div>
                <div className="p-8 sm:p-10">
                  <p className="eyebrow">Members</p>
                  <Dialog.Title className="mt-3 text-4xl leading-tight">Sign in for offers and fuller itineraries</Dialog.Title>
                  <Dialog.Description className="mt-3 text-ink-muted">
                    A free account takes a minute. Browsing stays open to everyone.
                  </Dialog.Description>
                  <ul className="mt-6 space-y-3">
                    {PERKS.map((p, i) => (
                      <motion.li
                        key={p}
                        className="flex gap-3 text-[0.95rem]"
                        initial={{ opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + i * 0.08, duration: 0.4 }}
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-olive text-cream">
                          <Check size={12} strokeWidth={3} />
                        </span>
                        {p}
                      </motion.li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <Button type="button" onClick={() => go("signup")}>
                      Create a free account
                    </Button>
                    <Button type="button" variant="outline" onClick={() => go("login")}>
                      Sign in
                    </Button>
                  </div>
                  <Dialog.Close className="mt-5 text-sm font-semibold text-ink-muted underline-offset-4 hover:text-espresso hover:underline">
                    Maybe later
                  </Dialog.Close>
                </div>
                <Dialog.Close
                  className="absolute right-4 top-4 rounded-full bg-cream/90 p-2 text-ink-muted transition hover:bg-sand hover:text-espresso"
                  aria-label="Close"
                >
                  <X size={18} />
                </Dialog.Close>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
