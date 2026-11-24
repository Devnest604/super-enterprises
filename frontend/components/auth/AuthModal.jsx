"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useState } from "react";

import { LoginForm, SignupForm } from "./forms";

/** Sign-in / sign-up dialog. Opened through useAuth().openAuth(); keeps the user on the current page. */
export default function AuthModal({ state, onClose }) {
  return (
    <Dialog.Root open={!!state} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-espresso/60 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[61] max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-cream p-7 shadow-2xl sm:p-9">
          {state && <Body key={state.mode} state={state} onClose={onClose} />}
          <Dialog.Close className="absolute right-4 top-4 rounded-full p-2 text-ink-muted hover:bg-sand hover:text-espresso" aria-label="Close">
            <X size={18} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Body({ state, onClose }) {
  const [mode, setMode] = useState(state.mode);
  const done = (user) => {
    onClose();
    state.onSuccess?.(user);
  };

  return (
    <>
      <p className="eyebrow">{mode === "login" ? "Welcome back" : "Join us"}</p>
      <Dialog.Title className="mt-2 text-3xl">{mode === "login" ? "Sign in to continue" : "Create your account"}</Dialog.Title>
      <Dialog.Description className="mb-6 mt-2 text-sm text-ink-muted">
        {state.reason ?? "Browsing is always free — an account lets you send booking requests and track them."}
      </Dialog.Description>
      <div role="tablist" className="mb-6 grid grid-cols-2 rounded-full bg-sand/70 p-1 text-sm font-semibold">
        {[
          ["login", "Sign in"],
          ["signup", "Create account"],
        ].map(([m, label]) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={`rounded-full py-2.5 transition ${mode === m ? "bg-cream text-espresso shadow" : "text-ink-muted hover:text-espresso"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {mode === "login" ? <LoginForm onSuccess={done} onSwitch={() => setMode("signup")} /> : <SignupForm onSuccess={done} onSwitch={() => setMode("login")} />}
    </>
  );
}
