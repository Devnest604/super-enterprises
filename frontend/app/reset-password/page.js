"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import AuthCard from "@/components/auth/AuthCard";
import { PasswordInput, passwordRule } from "@/components/auth/forms";
import { Field } from "@/components/forms/fields";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";

const schema = z
  .object({ password: passwordRule, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" });

export default function ResetPasswordPage() {
  return (
    <AuthCard eyebrow="Account" title="Choose a new password">
      <Suspense>
        <Reset />
      </Suspense>
    </AuthCard>
  );
}

function Reset() {
  const token = useSearchParams().get("token");
  const [done, setDone] = useState(false);
  const [error, setError] = useState(token ? null : "This reset link is incomplete. Please request a new one.");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const submit = async ({ password }) => {
    setError(null);
    try {
      await api("/auth/reset-password", { method: "POST", body: { token, password } });
      setDone(true);
    } catch (e) {
      setError(e.status === 400 ? "This reset link is invalid or has expired. Please request a new one." : "Something went wrong. Please try again.");
    }
  };

  if (done) {
    return (
      <div>
        <p className="flex items-center gap-3 text-lg">
          <CheckCircle2 className="text-olive" /> Your password has been changed.
        </p>
        <p className="mt-3 text-ink-muted">For your security, you have been signed out on all devices.</p>
        <Button href="/login" className="mt-8">
          Sign in
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
      <Field label="New password" error={errors.password?.message}>
        <PasswordInput registration={register("password")} autoComplete="new-password" />
      </Field>
      <Field label="Confirm new password" error={errors.confirm?.message}>
        <PasswordInput registration={register("confirm")} autoComplete="new-password" />
      </Field>
      <p className="text-xs text-ink-muted">At least 8 characters, with a letter and a number.</p>
      {error && (
        <p className="text-sm text-terracotta">
          {error}{" "}
          <a href="/forgot-password" className="underline">
            Request a new link
          </a>
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting || !token}>
        {isSubmitting ? "Saving…" : "Save new password"}
      </Button>
    </form>
  );
}
