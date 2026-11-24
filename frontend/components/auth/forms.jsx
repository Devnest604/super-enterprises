"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Field, inputClass } from "@/components/forms/fields";
import Button from "@/components/ui/Button";

import { useAuth } from "./AuthProvider";

export const passwordRule = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(128)
  .regex(/[A-Za-z]/, "Include at least one letter")
  .regex(/\d/, "Include at least one number");

/** Only allow same-site relative paths as post-login destinations. */
export function safeNext(next, fallback = "/account") {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

export function PasswordInput({ registration, autoComplete = "current-password" }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative block">
      <input className={`${inputClass} pr-12`} type={show ? "text" : "password"} autoComplete={autoComplete} {...registration} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-3 top-1/2 mt-[3px] -translate-y-1/2 rounded-full p-1.5 text-ink-muted hover:text-espresso"
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </span>
  );
}

const loginSchema = z.object({ email: z.email("Enter a valid email"), password: z.string().min(1, "Enter your password") });

export function LoginForm({ onSuccess, onSwitch }) {
  const { login } = useAuth();
  const [error, setError] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const submit = async ({ email, password }) => {
    setError(null);
    try {
      onSuccess?.(await login(email, password));
    } catch (e) {
      setError(e.status === 429 ? "Too many attempts. Please wait a minute." : e.status === 401 ? "Incorrect email or password." : "Could not sign in. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <Field label="Email" error={errors.email?.message}>
        <input className={inputClass} type="email" autoComplete="email" {...register("email")} />
      </Field>
      <Field label="Password" error={errors.password?.message}>
        <PasswordInput registration={register("password")} />
      </Field>
      <div className="text-right">
        <Link href="/forgot-password" className="text-sm text-terracotta hover:underline">
          Forgot password?
        </Link>
      </div>
      {error && <p role="alert" className="text-sm text-terracotta">{error}</p>}
      <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Signing in…" : "Sign in"}
      </Button>
      {onSwitch && (
        <p className="text-center text-sm text-ink-muted">
          New to Super Enterprises?{" "}
          <button type="button" onClick={onSwitch} className="font-semibold text-terracotta hover:underline">
            Create an account
          </button>
        </p>
      )}
    </form>
  );
}

const signupSchema = z
  .object({
    name: z.string().trim().min(2, "Please enter your name").max(80),
    email: z.email("Enter a valid email"),
    phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone number"),
    password: passwordRule,
    confirm: z.string(),
    terms: z.literal(true, { error: "Please accept the terms to continue" }),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" });

export function SignupForm({ onSuccess, onSwitch }) {
  const { signup } = useAuth();
  const [error, setError] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(signupSchema) });

  const submit = async ({ name, email, phone, password }) => {
    setError(null);
    try {
      onSuccess?.(await signup({ name, email, phone, password }));
    } catch (e) {
      setError(e.status === 409 || e.status === 422 ? e.message : e.status === 429 ? "Too many attempts. Please wait a minute." : "Could not create your account. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <Field label="Full name" error={errors.name?.message}>
        <input className={inputClass} autoComplete="name" {...register("name")} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" error={errors.email?.message}>
          <input className={inputClass} type="email" autoComplete="email" {...register("email")} />
        </Field>
        <Field label="Mobile number" error={errors.phone?.message}>
          <input className={inputClass} type="tel" autoComplete="tel" {...register("phone")} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Password" error={errors.password?.message}>
          <PasswordInput registration={register("password")} autoComplete="new-password" />
        </Field>
        <Field label="Confirm password" error={errors.confirm?.message}>
          <PasswordInput registration={register("confirm")} autoComplete="new-password" />
        </Field>
      </div>
      <p className="text-xs text-ink-muted">At least 8 characters, with a letter and a number.</p>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" className="mt-1 h-4 w-4 accent-terracotta" {...register("terms")} />
        <span>
          I agree to the{" "}
          <Link href="/terms" target="_blank" className="text-terracotta hover:underline">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" target="_blank" className="text-terracotta hover:underline">
            privacy policy
          </Link>
          .
        </span>
      </label>
      {errors.terms && <p className="text-xs text-terracotta">{errors.terms.message}</p>}
      {error && <p role="alert" className="text-sm text-terracotta">{error}</p>}
      <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Creating account…" : "Create account"}
      </Button>
      {onSwitch && (
        <p className="text-center text-sm text-ink-muted">
          Already have an account?{" "}
          <button type="button" onClick={onSwitch} className="font-semibold text-terracotta hover:underline">
            Sign in
          </button>
        </p>
      )}
    </form>
  );
}
