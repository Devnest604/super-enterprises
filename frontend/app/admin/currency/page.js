"use client";

import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";

import { refreshCurrencyPage } from "@/app/admin/actions";
import { inputClass } from "@/components/forms/fields";
import { dateTime, ListState, Panel, useAdminData } from "@/components/admin/ui";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";

const BLANK = { code: "", name: "", country: "", symbol: "", buy: "", sell: "", active: true };
const cell = `${inputClass} mt-0 px-3 py-2.5`;

export default function Page() {
  const { data, error, reload } = useAdminData("/admin/currencies");
  return (
    <ListState data={data && { items: [true] }} error={error} reload={reload}>
      {/* key: a fresh form after each load, so its default values match */}
      {data && <RateBoard key={data.map((c) => c.updated_at).join()} rows={data} />}
    </ListState>
  );
}

function RateBoard({ rows }) {
  const [message, setMessage] = useState(null);
  const [saved, setSaved] = useState(rows);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { isSubmitting, isDirty },
  } = useForm({ defaultValues: { currencies: rows } });
  const { fields, append, remove, move } = useFieldArray({ control, name: "currencies" });
  const live = useWatch({ control, name: "currencies" });

  const submit = async ({ currencies }) => {
    setMessage(null);
    try {
      const body = {
        currencies: currencies.map((c) => ({ ...c, code: c.code.trim(), buy: Number(c.buy), sell: Number(c.sell) })),
      };
      const next = await api("/admin/currencies", { method: "PUT", body });
      setSaved(next);
      reset({ currencies: next });
      await refreshCurrencyPage();
      setMessage({ ok: true, text: "Saved. The currency exchange page shows the new rates now." });
    } catch (e) {
      setMessage({ ok: false, text: e.message || "Could not save the rates." });
    }
  };

  const updatedAt = (code) => saved.find((c) => c.code === code)?.updated_at;

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-6">
      <Panel
        title="Currency rates"
        action={
          <Link
            href="/currency-exchange"
            target="_blank"
            className="text-sm font-semibold text-terracotta hover:underline"
          >
            View the public page
          </Link>
        }
      >
        <p className="max-w-3xl text-sm text-ink-muted">
          Rates are in rupees for one unit. <strong className="text-espresso">We buy</strong> is what you pay a customer
          who sells you currency; <strong className="text-espresso">We sell</strong> is what a customer pays you. The
          converter uses the selling rate for rupees to foreign currency and the buying rate the other way. Hidden rows
          stay here but are not shown on the website. The order here is the order on the page.
        </p>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[56rem] text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.15em] text-ink-muted">
              <tr>
                <th className="pb-3 pr-2 font-semibold">Code</th>
                <th className="pb-3 pr-2 font-semibold">Name</th>
                <th className="pb-3 pr-2 font-semibold">Country</th>
                <th className="pb-3 pr-2 font-semibold">Symbol</th>
                <th className="pb-3 pr-2 font-semibold">We buy (₹)</th>
                <th className="pb-3 pr-2 font-semibold">We sell (₹)</th>
                <th className="pb-3 pr-2 font-semibold">Margin</th>
                <th className="pb-3 font-semibold">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-espresso/8">
              {fields.map((f, i) => {
                const row = live?.[i] ?? f;
                const buy = Number(row.buy);
                const sell = Number(row.sell);
                const margin = buy > 0 && sell > 0 ? ((sell - buy) / buy) * 100 : null;
                const when = updatedAt(row.code);
                return (
                  <tr key={f.id} className={`align-top transition-opacity ${row.active ? "" : "opacity-50"}`}>
                    <td className="py-3 pr-2">
                      <input
                        aria-label="Currency code"
                        maxLength={3}
                        placeholder="USD"
                        className={`${cell} w-20 uppercase`}
                        {...register(`currencies.${i}.code`)}
                      />
                    </td>
                    <td className="py-3 pr-2">
                      <input
                        aria-label="Currency name"
                        placeholder="US Dollar"
                        className={cell}
                        {...register(`currencies.${i}.name`)}
                      />
                      {when && <span className="mt-1 block text-xs text-ink-muted">Rate set {dateTime(when)}</span>}
                    </td>
                    <td className="py-3 pr-2">
                      <input
                        aria-label="Country"
                        placeholder="United States"
                        className={cell}
                        {...register(`currencies.${i}.country`)}
                      />
                    </td>
                    <td className="py-3 pr-2">
                      <input
                        aria-label="Symbol"
                        maxLength={6}
                        placeholder="$"
                        className={`${cell} w-20`}
                        {...register(`currencies.${i}.symbol`)}
                      />
                    </td>
                    <td className="py-3 pr-2">
                      <input
                        aria-label="We buy, rupees"
                        type="number"
                        step="0.01"
                        min="0"
                        className={`${cell} w-28 lining-nums`}
                        {...register(`currencies.${i}.buy`)}
                      />
                    </td>
                    <td className="py-3 pr-2">
                      <input
                        aria-label="We sell, rupees"
                        type="number"
                        step="0.01"
                        min="0"
                        className={`${cell} w-28 lining-nums`}
                        {...register(`currencies.${i}.sell`)}
                      />
                    </td>
                    <td
                      className={`py-5 pr-2 lining-nums ${margin !== null && margin < 0 ? "font-semibold text-terracotta" : "text-ink-muted"}`}
                    >
                      {margin === null ? "–" : `${margin.toFixed(1)}%`}
                    </td>
                    <td className="py-3">
                      <div className="flex gap-1">
                        <IconButton
                          label={row.active ? "Hide from the website" : "Show on the website"}
                          onClick={() => setValue(`currencies.${i}.active`, !row.active, { shouldDirty: true })}
                        >
                          {row.active ? <Eye size={16} /> : <EyeOff size={16} />}
                        </IconButton>
                        <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)}>
                          <ArrowUp size={16} />
                        </IconButton>
                        <IconButton label="Move down" disabled={i === fields.length - 1} onClick={() => move(i, i + 1)}>
                          <ArrowDown size={16} />
                        </IconButton>
                        <IconButton label="Remove" onClick={() => remove(i)}>
                          <Trash2 size={16} />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <Button type="button" variant="outline" size="sm" className="mt-5" onClick={() => append(BLANK)}>
          <Plus size={16} /> Add a currency
        </Button>
      </Panel>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? "Saving…" : "Save rates"}
        </Button>
        {message && (
          <p role="status" className={`text-sm ${message.ok ? "text-olive" : "text-terracotta"}`}>
            {message.text}
          </p>
        )}
      </div>
    </form>
  );
}

function IconButton({ label, children, ...props }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className="flex h-10 w-10 items-center justify-center rounded-full text-ink-muted transition hover:bg-sand/60 hover:text-espresso disabled:pointer-events-none disabled:opacity-30"
      {...props}
    >
      {children}
    </button>
  );
}
