"use client";

import { MailWarning } from "lucide-react";
import { useState } from "react";

import { api } from "@/lib/api";

export default function VerifyBanner({ email }) {
  const [state, setState] = useState("idle");
  const resend = async () => {
    setState("sending");
    try {
      await api("/auth/resend-verification", { method: "POST" });
      setState("sent");
    } catch (e) {
      setState(e.status === 429 ? "limited" : "error");
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-brass/40 bg-brass/10 px-5 py-4 text-sm">
      <MailWarning size={20} className="shrink-0 text-brass" />
      <p className="flex-1">
        Please confirm your email address. We sent a link to <strong>{email}</strong> — you will need it to send booking requests.
      </p>
      {state === "sent" ? (
        <span className="font-semibold text-olive">New link sent</span>
      ) : (
        <button type="button" onClick={resend} disabled={state === "sending"} className="font-semibold text-terracotta hover:underline disabled:opacity-60">
          {state === "limited" ? "Please wait a minute" : state === "error" ? "Try again" : "Resend confirmation email"}
        </button>
      )}
    </div>
  );
}
