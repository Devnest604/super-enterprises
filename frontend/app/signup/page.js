"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

import AuthCard from "@/components/auth/AuthCard";
import { safeNext, SignupForm } from "@/components/auth/forms";
import { IMG } from "@/lib/images";

export default function SignupPage() {
  return (
    <AuthCard
      eyebrow="Join us"
      title="Create your account"
      intro="Browsing is always free. An account lets you send booking requests and follow their status."
      image={IMG.kashmir}
    >
      <Suspense>
        <Signup />
      </Suspense>
    </AuthCard>
  );
}

function Signup() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  return (
    <>
      <SignupForm onSuccess={() => router.replace(safeNext(next))} />
      <p className="mt-6 text-center text-sm text-ink-muted">
        Already registered?{" "}
        <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-terracotta hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
