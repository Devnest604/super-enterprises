"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import AuthCard from "@/components/auth/AuthCard";
import { Field, inputClass } from "@/components/forms/fields";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";

const schema = z.object({ email: z.email("Enter a valid email") });

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const submit = async (values) => {
    setError(null);
    try {
      await api("/auth/forgot-password", { method: "POST", body: values });
      setSent(true);
    } catch (e) {
      setError(e.status === 429 ? "Too many requests. Please wait a minute." : "Something went wrong. Please try again.");
    }
  };

  return (
    <AuthCard eyebrow="Account" title="Forgot your password?" intro="Enter your email and we will send you a link to choose a new one.">
      {sent ? (
        <div>
          <p className="flex items-center gap-3 text-lg">
            <MailCheck className="text-olive" /> Check your inbox
          </p>
          <p className="mt-3 text-ink-muted">If an account exists for that email, a reset link is on its way. It is valid for one hour.</p>
          <Button href="/login" variant="outline" className="mt-8">
            Back to sign in
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
          <Field label="Email" error={errors.email?.message}>
            <input className={inputClass} type="email" autoComplete="email" {...register("email")} />
          </Field>
          {error && <p className="text-sm text-terracotta">{error}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Sending…" : "Send reset link"}
          </Button>
          <p className="text-center text-sm">
            <Link href="/login" className="text-terracotta hover:underline">
              Back to sign in
            </Link>
          </p>
        </form>
      )}
    </AuthCard>
  );
}
