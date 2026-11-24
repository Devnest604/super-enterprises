"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import Button from "@/components/ui/Button";
import { api } from "@/lib/api";

import { errorMessage, Field, Honeypot, inputClass } from "./fields";

const PHONE = /^\+?[0-9 ()-]{7,20}$/;

/** Builds its schema from the service's `enquiry_fields` (defined in the backend seed/admin). */
export default function ServiceEnquiryForm({ service }) {
  const fields = useMemo(() => service.enquiry_fields ?? [], [service.enquiry_fields]);
  const schema = useMemo(() => {
    const details = Object.fromEntries(
      fields.map((f) => [f.name, f.required ? z.string().trim().min(1, `${f.label} is required`) : z.string().optional()]),
    );
    return z.object({
      name: z.string().trim().min(2, "Please enter your name"),
      phone: z.string().trim().regex(PHONE, "Enter a valid phone number"),
      email: z.union([z.literal(""), z.email("Enter a valid email")]).optional(),
      message: z.string().max(3000).optional(),
      website: z.string().max(0).optional(),
      details: z.object(details),
    });
  }, [fields]);

  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async ({ details, email, ...rest }) => {
    setServerError(null);
    const clean = Object.fromEntries(Object.entries(details ?? {}).filter(([, v]) => v));
    try {
      await api("/leads/service-enquiry", {
        method: "POST",
        body: { ...rest, email: email || null, service_slug: service.slug, details: clean },
      });
      setDone(true);
    } catch (e) {
      setServerError(errorMessage(e));
    }
  };

  if (done) {
    return (
      <div className="py-10 text-center">
        <CheckCircle2 className="mx-auto text-olive" size={44} strokeWidth={1.5} />
        <p className="mt-4 font-serif text-3xl">Enquiry received</p>
        <p className="mt-2 text-ink-muted">We will contact you shortly about {service.title.toLowerCase()}.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" error={errors.name?.message}>
          <input className={inputClass} autoComplete="name" {...register("name")} />
        </Field>
        <Field label="Phone" error={errors.phone?.message}>
          <input className={inputClass} type="tel" autoComplete="tel" {...register("phone")} />
        </Field>
      </div>
      <Field label="Email (optional)" error={errors.email?.message}>
        <input className={inputClass} type="email" autoComplete="email" {...register("email")} />
      </Field>

      {fields.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <Field key={f.name} label={`${f.label}${f.required ? "" : " (optional)"}`} error={errors.details?.[f.name]?.message}>
              {f.type === "select" ? (
                <select className={inputClass} defaultValue="" {...register(`details.${f.name}`)}>
                  <option value="" disabled={f.required}>
                    Select…
                  </option>
                  {f.options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input className={inputClass} type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"} min={f.type === "number" ? 1 : undefined} {...register(`details.${f.name}`)} />
              )}
            </Field>
          ))}
        </div>
      )}

      <Field label="Anything else? (optional)" error={errors.message?.message}>
        <textarea rows={3} className={inputClass} {...register("message")} />
      </Field>
      <Honeypot register={register} />
      {serverError && <p className="text-sm text-terracotta">{serverError}</p>}
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send enquiry"}
      </Button>
    </form>
  );
}
