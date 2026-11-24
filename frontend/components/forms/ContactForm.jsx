"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import Button from "@/components/ui/Button";
import { api } from "@/lib/api";

import { errorMessage, Field, Honeypot, inputClass } from "./fields";

const CONTACT_METHODS = ["Phone", "WhatsApp", "Email"];

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  email: z.email("Enter a valid email"),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone number"),
  subject: z.string().trim().min(2, "Please add a subject").max(120),
  preferred_contact: z.enum(CONTACT_METHODS),
  message: z.string().trim().min(10, "Please write at least a few words").max(3000),
  website: z.string().max(0).optional(),
});

export default function ContactForm() {
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { preferred_contact: "Phone" } });

  const onSubmit = async (values) => {
    setServerError(null);
    try {
      await api("/leads/contact", { method: "POST", body: values });
      reset();
      setDone(true);
    } catch (e) {
      setServerError(errorMessage(e));
    }
  };

  if (done) {
    return (
      <div className="py-14 text-center">
        <CheckCircle2 className="mx-auto text-olive" size={48} strokeWidth={1.5} />
        <p className="mt-4 font-serif text-4xl">Thank you for writing</p>
        <p className="mt-2 text-ink-muted">We usually reply within one working day.</p>
        <button type="button" onClick={() => setDone(false)} className="mt-6 text-sm font-semibold text-terracotta hover:underline">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" error={errors.name?.message}>
          <input className={inputClass} autoComplete="name" {...register("name")} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input className={inputClass} type="email" autoComplete="email" {...register("email")} />
        </Field>
        <Field label="Phone" error={errors.phone?.message}>
          <input className={inputClass} type="tel" autoComplete="tel" {...register("phone")} />
        </Field>
        <Field label="Subject" error={errors.subject?.message}>
          <input className={inputClass} placeholder="e.g. Family trip to Kashmir in May" {...register("subject")} />
        </Field>
      </div>

      <fieldset>
        <legend className="text-sm font-medium">How should we contact you?</legend>
        <div className="mt-2 flex flex-wrap gap-3">
          {CONTACT_METHODS.map((m) => (
            <label key={m} className="cursor-pointer">
              <input type="radio" value={m} className="peer sr-only" {...register("preferred_contact")} />
              <span className="inline-block rounded-full border border-espresso/15 px-5 py-2 text-sm transition peer-checked:border-terracotta peer-checked:bg-terracotta peer-checked:text-cream peer-focus-visible:ring-2 peer-focus-visible:ring-terracotta">
                {m}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Field label="Message" error={errors.message?.message}>
        <textarea rows={5} className={inputClass} placeholder="Tell us about your travel plans, dates and number of travellers." {...register("message")} />
      </Field>
      <Honeypot register={register} />
      {serverError && <p className="text-sm text-terracotta">{serverError}</p>}
      <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
