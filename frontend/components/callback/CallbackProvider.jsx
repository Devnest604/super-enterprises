"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, PhoneCall, X } from "lucide-react";
import { createContext, useCallback, useContext, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import Button from "@/components/ui/Button";
import { api } from "@/lib/api";

const CallbackContext = createContext({ openCallback: () => {} });

/** Any client component can call `useCallbackRequest().openCallback({ packageSlug, title })`. */
export const useCallbackRequest = () => useContext(CallbackContext);

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone number"),
  preferred_time: z.string().optional(),
  website: z.string().max(0).optional(), // honeypot
});

const TIMES = ["Morning (9–12)", "Afternoon (12–4)", "Evening (4–8)", "Any time"];

export default function CallbackProvider({ children }) {
  const [state, setState] = useState({ open: false, packageSlug: null, title: null });
  const openCallback = useCallback(
    ({ packageSlug = null, title = null } = {}) => setState({ open: true, packageSlug, title }),
    [],
  );

  return (
    <CallbackContext.Provider value={{ openCallback }}>
      {children}
      <Dialog.Root open={state.open} onOpenChange={(open) => setState((s) => ({ ...s, open }))}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-espresso/60 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-[61] max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 overflow-y-auto -translate-y-1/2 rounded-3xl bg-cream p-7 shadow-2xl sm:p-9">
            {state.open && (
              <CallbackForm
                key={state.packageSlug ?? "general"}
                packageSlug={state.packageSlug}
                title={state.title}
              />
            )}
            <Dialog.Close
              className="absolute right-4 top-4 rounded-full p-2 text-ink-muted transition hover:bg-sand hover:text-espresso"
              aria-label="Close"
            >
              <X size={18} />
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </CallbackContext.Provider>
  );
}

function CallbackForm({ packageSlug, title }) {
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { preferred_time: TIMES[3] } });

  const onSubmit = async (values) => {
    setServerError(null);
    try {
      await api("/leads/callback", { method: "POST", body: { ...values, package_slug: packageSlug } });
      setDone(true);
    } catch (e) {
      setServerError(e.status === 429 ? "Too many requests. Please try again in a minute." : "Something went wrong. Please call us instead.");
    }
  };

  if (done) {
    return (
      <div className="py-6 text-center">
        <CheckCircle2 className="mx-auto text-olive" size={44} strokeWidth={1.5} />
        <Dialog.Title className="mt-4 text-3xl">Thank you</Dialog.Title>
        <Dialog.Description className="mt-2 text-ink-muted">
          Our travel desk will call you back shortly.
        </Dialog.Description>
      </div>
    );
  }

  const field =
    "mt-1.5 w-full rounded-xl border border-espresso/15 bg-white/70 px-4 py-3 outline-none transition focus:border-terracotta";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <span className="eyebrow inline-flex items-center gap-2">
        <PhoneCall size={14} /> Request a callback
      </span>
      <Dialog.Title className="mt-3 text-3xl">{title ?? "Let us plan it for you"}</Dialog.Title>
      <Dialog.Description className="mt-2 text-[0.95rem] text-ink-muted">
        Leave your number and a travel expert will call you. No account needed.
      </Dialog.Description>

      <div className="mt-6 space-y-4">
        <label className="block text-sm font-medium">
          Your name
          <input className={field} autoComplete="name" {...register("name")} />
          {errors.name && <span className="mt-1 block text-xs text-terracotta">{errors.name.message}</span>}
        </label>
        <label className="block text-sm font-medium">
          Phone number
          <input className={field} type="tel" autoComplete="tel" inputMode="tel" {...register("phone")} />
          {errors.phone && <span className="mt-1 block text-xs text-terracotta">{errors.phone.message}</span>}
        </label>
        <label className="block text-sm font-medium">
          Best time to call
          <select className={field} {...register("preferred_time")}>
            {TIMES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" {...register("website")} />
      </div>

      {serverError && <p className="mt-4 text-sm text-terracotta">{serverError}</p>}
      <Button type="submit" className="mt-7 w-full" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Call me back"}
      </Button>
    </form>
  );
}
