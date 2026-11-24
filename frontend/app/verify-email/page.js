"use client";

import { CheckCircle2, CircleX, LoaderCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

import AuthCard from "@/components/auth/AuthCard";
import { useAuth } from "@/components/auth/AuthProvider";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";

export default function VerifyEmailPage() {
  return (
    <AuthCard eyebrow="Account" title="Confirm your email">
      <Suspense>
        <Verify />
      </Suspense>
    </AuthCard>
  );
}

function Verify() {
  const token = useSearchParams().get("token");
  const { reload } = useAuth();
  const [state, setState] = useState(token ? "working" : "error");
  const ran = useRef(false);

  useEffect(() => {
    if (!token || ran.current) return;
    ran.current = true; // avoid double-submitting in React strict mode
    api("/auth/verify-email", { method: "POST", body: { token } })
      .then(() => {
        setState("done");
        reload();
      })
      .catch(() => setState("error"));
  }, [token, reload]);

  if (state === "working") {
    return (
      <p className="flex items-center gap-3 text-ink-muted">
        <LoaderCircle className="animate-spin" size={20} /> Confirming…
      </p>
    );
  }
  if (state === "done") {
    return (
      <div>
        <p className="flex items-center gap-3 text-lg">
          <CheckCircle2 className="text-olive" /> Your email is confirmed. Thank you!
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/packages">Browse packages</Button>
          <Button href="/account" variant="outline">
            My account
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div>
      <p className="flex items-center gap-3 text-lg">
        <CircleX className="text-terracotta" /> This link is invalid or has expired.
      </p>
      <p className="mt-3 text-ink-muted">Sign in and use “Resend confirmation email” on your account page to get a new link.</p>
      <Button href="/account" className="mt-8">
        Go to my account
      </Button>
    </div>
  );
}
