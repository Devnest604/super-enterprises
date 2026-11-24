"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BadgeCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useAuth } from "@/components/auth/AuthProvider";
import { PasswordInput, passwordRule } from "@/components/auth/forms";
import VerifyBanner from "@/components/auth/VerifyBanner";
import { Field, inputClass } from "@/components/forms/fields";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone number"),
});

const passwordSchema = z
  .object({ current_password: z.string().min(1, "Enter your current password"), new_password: passwordRule, confirm: z.string() })
  .refine((v) => v.new_password === v.confirm, { path: ["confirm"], message: "Passwords do not match" });

export default function AccountPage() {
  const { user } = useAuth();
  return (
    <div className="space-y-10">
      {!user.is_verified && <VerifyBanner email={user.email} />}
      <div className="grid gap-8 lg:grid-cols-2">
        <Card title="Your details">
          <ProfileForm />
        </Card>
        <Card title="Change password">
          <PasswordForm />
        </Card>
      </div>
    </div>
  );
}

function Card({ title, children }) {
  return (
    <div className="rounded-[2rem] bg-white p-8 ring-1 ring-espresso/8">
      <h2 className="mb-6 text-3xl">{title}</h2>
      {children}
    </div>
  );
}

function ProfileForm() {
  const { user, setUser } = useAuth();
  const [msg, setMsg] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
  } = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: user.name, phone: user.phone } });

  const submit = async (values) => {
    setMsg(null);
    try {
      const u = await api("/auth/me", { method: "PATCH", body: values });
      setUser(u);
      reset({ name: u.name, phone: u.phone });
      setMsg({ ok: true, text: "Saved." });
    } catch (e) {
      setMsg({ ok: false, text: e.message || "Could not save." });
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <Field label="Email">
        <span className="mt-1.5 flex items-center gap-2 rounded-xl bg-sand/50 px-4 py-3 text-[0.97rem]">
          {user.email}
          {user.is_verified && (
            <span className="ml-auto flex items-center gap-1 text-xs font-semibold text-olive">
              <BadgeCheck size={14} /> Verified
            </span>
          )}
        </span>
      </Field>
      <Field label="Full name" error={errors.name?.message}>
        <input className={inputClass} autoComplete="name" {...register("name")} />
      </Field>
      <Field label="Mobile number" error={errors.phone?.message}>
        <input className={inputClass} type="tel" autoComplete="tel" {...register("phone")} />
      </Field>
      {msg && <p className={`text-sm ${msg.ok ? "text-olive" : "text-terracotta"}`}>{msg.text}</p>}
      <Button type="submit" disabled={isSubmitting || !isDirty}>
        {isSubmitting ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}

function PasswordForm() {
  const { setUser } = useAuth();
  const [msg, setMsg] = useState(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(passwordSchema) });

  const submit = async ({ current_password, new_password }) => {
    setMsg(null);
    try {
      setUser(await api("/auth/change-password", { method: "POST", body: { current_password, new_password } }));
      reset({ current_password: "", new_password: "", confirm: "" });
      setMsg({ ok: true, text: "Password changed. Other devices have been signed out." });
    } catch (e) {
      setMsg({ ok: false, text: e.status === 400 ? "Your current password is incorrect." : e.message || "Could not change password." });
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <Field label="Current password" error={errors.current_password?.message}>
        <PasswordInput registration={register("current_password")} />
      </Field>
      <Field label="New password" error={errors.new_password?.message}>
        <PasswordInput registration={register("new_password")} autoComplete="new-password" />
      </Field>
      <Field label="Confirm new password" error={errors.confirm?.message}>
        <PasswordInput registration={register("confirm")} autoComplete="new-password" />
      </Field>
      {msg && <p className={`text-sm ${msg.ok ? "text-olive" : "text-terracotta"}`}>{msg.text}</p>}
      <Button type="submit" variant="outline" disabled={isSubmitting}>
        {isSubmitting ? "Saving…" : "Change password"}
      </Button>
    </form>
  );
}
