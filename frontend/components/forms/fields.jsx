// Shared form field styling for enquiry and contact forms.
export const inputClass =
  "mt-1.5 w-full rounded-xl border border-espresso/15 bg-white/80 px-4 py-3 text-[0.97rem] outline-none transition focus:border-terracotta";

export function Field({ label, error, children, className = "" }) {
  return (
    <label className={`block text-sm font-medium ${className}`}>
      {label}
      {children}
      {error && <span className="mt-1 block text-xs text-terracotta">{error}</span>}
    </label>
  );
}

export function Honeypot({ register }) {
  return <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" {...register("website")} />;
}

export function errorMessage(e) {
  if (e?.status === 429) return "Too many requests. Please try again in a minute.";
  if (e?.status === 422 && typeof e.detail === "string") return e.detail;
  return "Something went wrong. Please call or WhatsApp us instead.";
}
