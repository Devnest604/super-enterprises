"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

import AuthCard from "@/components/auth/AuthCard";
import { LoginForm, safeNext } from "@/components/auth/forms";

export default function LoginPage() {
  return (
    <AuthCard eyebrow="Welcome back" title="Sign in" intro="Track your booking requests and manage your details.">
      <Suspense>
        <Login />
      </Suspense>
    </AuthCard>
  );
}

function Login() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  return (
    <>
      <LoginForm onSuccess={() => router.replace(safeNext(next))} />
      <p className="mt-6 text-center text-sm text-ink-muted">
        New here?{" "}
        <Link href={`/signup${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-terracotta hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
