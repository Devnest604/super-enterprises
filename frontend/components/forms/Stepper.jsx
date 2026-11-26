import { Minus, Plus } from "lucide-react";

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/**
 * A number picker with − and + buttons (travellers in the booking dialog and
 * the trip request form). With `editable`, the number is also a field people
 * can type into, for large groups.
 */
export default function Stepper({ label, hint, min, max, value, onChange, name, editable = false }) {
  const btn =
    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-espresso/15 transition hover:border-terracotta hover:text-terracotta disabled:opacity-35 disabled:hover:border-espresso/15 disabled:hover:text-current";
  return (
    <div className="rounded-xl border border-espresso/15 bg-white/80 px-4 py-3">
      <p className="text-sm font-medium" id={`${name}-label`}>
        {label} <span className="font-normal text-ink-muted">· {hint}</span>
      </p>
      <div className="mt-2 flex items-center justify-between gap-3" role="group" aria-labelledby={`${name}-label`}>
        <button
          type="button"
          className={btn}
          onClick={() => onChange(clamp((Number.isNaN(value) ? min : value) - 1, min, max))}
          disabled={value <= min}
          aria-label={`Fewer ${label.toLowerCase()}`}
        >
          <Minus size={16} />
        </button>
        {editable ? (
          <input
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            value={Number.isNaN(value) ? "" : value}
            onChange={(e) => onChange(e.target.value === "" ? NaN : Math.trunc(Number(e.target.value)))}
            onBlur={() => onChange(clamp(Number.isNaN(value) ? min : value, min, max))}
            aria-label={`Number of ${label.toLowerCase()}`}
            className="w-24 min-w-0 rounded-lg border border-transparent bg-sand/40 py-1 text-center font-serif text-2xl lining-nums tabular-nums outline-none transition [appearance:textfield] focus:border-terracotta focus:bg-white [&::-webkit-inner-spin-button]:appearance-none"
          />
        ) : (
          <span className="font-serif text-2xl lining-nums tabular-nums" aria-live="polite">
            {value}
          </span>
        )}
        <button
          type="button"
          className={btn}
          onClick={() => onChange(clamp((Number.isNaN(value) ? min : value) + 1, min, max))}
          disabled={value >= max}
          aria-label={`More ${label.toLowerCase()}`}
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}
