"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";

import { CARD } from "./ui";

/**
 * Dashboard charts. Colours carry meaning (request types, booking outcomes,
 * how old a case is) and come from sets checked for colour-blind readers;
 * numbers are always written out (legend, list or table), so colour never
 * carries meaning alone.
 */

export const ACCENT = "#2a78d6";
const MUTED = "#94a3b8";
// Fixed colours: the same thing is always the same colour.
export const COLORS = {
  blue: "#2a78d6",
  orange: "#eb6834",
  aqua: "#1baf7a",
  amber: "#eda100",
  violet: "#6250d6",
  green: "#008300",
  red: "#d03b3b",
  grey: "#94a3b8",
};
// One blue, darkest for the largest share (ranked lists).
const RAMP = ["#184f95", "#256abf", "#3987e5", "#6da7ec", "#86b6ef", "#b7d3f6"];

export const pct = (v, total) => (total ? `${Math.round((v / total) * 100)}%` : "–");

function niceMax(v) {
  if (v <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

function Card({ title, note, action, children, className = "" }) {
  return (
    <figure className={`${CARD} ${className}`}>
      <figcaption className="flex items-start justify-between gap-3">
        <span>
          <span className="block text-lg font-medium text-slate-900">{title}</span>
          {note && <span className="mt-1 block text-sm text-slate-500">{note}</span>}
        </span>
        {action}
      </figcaption>
      {children}
    </figure>
  );
}

/**
 * The change against the previous period, e.g. "12% more than the previous 30 days".
 * `better` says which direction is good ("up" or "down"); green when it improved.
 */
export function Delta({ current, previous, better = "up", period }) {
  if (current == null || previous == null) return <span className="text-slate-500">No figure for the previous {period}</span>;
  if (!previous) {
    return <span className="text-slate-500">{current ? `None in the previous ${period}` : `Same as the previous ${period}`}</span>;
  }
  const change = Math.round(((current - previous) / previous) * 100);
  if (!change) return <span className="text-slate-500">Same as the previous {period}</span>;
  const good = (change > 0) === (better === "up");
  const Icon = change > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <span className={`inline-flex items-center gap-0.5 font-medium ${good ? "text-green-700" : "text-red-600"}`}>
        <Icon size={14} strokeWidth={2} aria-hidden="true" />
        {Math.abs(change)}%
      </span>
      <span className="text-slate-500">
        {change > 0 ? "more" : "less"} than the previous {period}
      </span>
    </span>
  );
}

/** A figure with a label. */
export function Figure({ value, label, sub }) {
  return (
    <div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-[1.75rem] font-medium leading-tight tabular-nums text-slate-900">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

/**
 * This period as a blue line against the previous period as a grey dashed one.
 * `series` is [{ label, value, previous }]. Hovering shows both values; there is a table view.
 */
export function TrendChart({ title, note, series, valueLabel = "This period", previousLabel = "Previous period" }) {
  const [hover, setHover] = useState(null);
  const max = niceMax(Math.max(1, ...series.flatMap((s) => [s.value, s.previous ?? 0])));
  const parts = Number.isInteger(max / 4) ? 4 : Number.isInteger(max / 5) ? 5 : 2;
  const ticks = Array.from({ length: parts + 1 }, (_, i) => (max / parts) * i);
  const n = series.length;
  const x = (i) => (n === 1 ? 50 : (i / (n - 1)) * 100);
  const y = (v) => 100 - (v / max) * 100;
  const line = (key) =>
    series
      .map((s, i) => (s[key] == null ? null : `${x(i)},${y(s[key])}`))
      .filter(Boolean)
      .join(" ");
  const labelEvery = Math.ceil(n / 8);

  return (
    <Card
      title={title}
      note={note}
      action={
        <ul className="flex flex-wrap justify-end gap-x-5 gap-y-1 text-sm text-slate-600">
          <li className="flex items-center gap-2">
            <span className="h-0.5 w-5 rounded-full" style={{ backgroundColor: ACCENT }} /> {valueLabel}
          </li>
          <li className="flex items-center gap-2">
            <span className="w-5 border-t-2 border-dashed" style={{ borderColor: MUTED }} /> {previousLabel}
          </li>
        </ul>
      }
    >
      <div className="relative mt-6 h-64 pl-8">
        {ticks.map((t) => (
          <div key={t} className="absolute inset-x-0 left-8 border-t border-slate-200" style={{ bottom: `${(t / max) * 100}%` }}>
            <span className="absolute -left-8 -top-2 w-6 text-right text-xs tabular-nums text-slate-400">{t}</span>
          </div>
        ))}
        <div className="absolute inset-y-0 left-8 right-0">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <polygon points={`${x(0)},100 ${line("value")} ${x(n - 1)},100`} fill={ACCENT} opacity="0.07" />
            <polyline points={line("previous")} fill="none" stroke={MUTED} strokeWidth="2" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
            <polyline points={line("value")} fill="none" stroke={ACCENT} strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {hover != null && (
            <>
              <div className="absolute inset-y-0 border-l border-slate-300" style={{ left: `${x(hover)}%` }} />
              <span
                className="absolute h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-slate-50"
                style={{ left: `${x(hover)}%`, bottom: `${100 - y(series[hover].value)}%`, backgroundColor: ACCENT }}
              />
              <div
                className={`pointer-events-none absolute top-0 z-10 w-max rounded-lg bg-slate-900 px-3 py-2 text-xs text-white shadow-lg ${x(hover) > 60 ? "-translate-x-[calc(100%+12px)]" : "translate-x-3"}`}
                style={{ left: `${x(hover)}%` }}
              >
                <p className="mb-1 font-medium">{series[hover].label}</p>
                <p>
                  {valueLabel}: <strong className="tabular-nums">{series[hover].value}</strong>
                </p>
                {series[hover].previous != null && (
                  <p className="text-slate-300">
                    {previousLabel}: <span className="tabular-nums">{series[hover].previous}</span>
                  </p>
                )}
              </div>
            </>
          )}
          {/* Hover targets, one per point, wider than the point itself */}
          <div className="absolute inset-0 flex">
            {series.map((s, i) => (
              <div key={s.label} className="h-full flex-1" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} />
            ))}
          </div>
        </div>
      </div>
      <div className="relative ml-8 mt-2 h-4 text-xs text-slate-500">
        {series.map((s, i) =>
          i % labelEvery === 0 ? (
            <span key={s.label} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${x(i)}%` }}>
              {s.label}
            </span>
          ) : null,
        )}
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-xs font-medium text-blue-700">Show as table</summary>
        <table className="mt-2 w-full text-xs">
          <thead className="text-left text-slate-500">
            <tr>
              <th className="py-1 font-medium">Period</th>
              <th className="py-1 text-right font-medium">{valueLabel}</th>
              <th className="py-1 text-right font-medium">{previousLabel}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {series.map((s) => (
              <tr key={s.label}>
                <td className="py-1 text-slate-600">{s.label}</td>
                <td className="py-1 text-right tabular-nums">{s.value}</td>
                <td className="py-1 text-right tabular-nums text-slate-500">{s.previous ?? "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </Card>
  );
}

/**
 * Steps from first contact to the result, each as a bar against the first step,
 * with the share kept from the step before. The last step is the one in blue.
 */
export function Funnel({ title, note, steps, action, className }) {
  const first = steps[0]?.value || 0;
  return (
    <Card title={title} note={note} action={action} className={className}>
      {first ? (
        <ol className="mt-6 space-y-5">
          {steps.map((s, i) => {
            const last = i === steps.length - 1;
            return (
              <li key={s.label}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                  <span className="text-slate-700">{s.label}</span>
                  <span className="tabular-nums">
                    <span className="text-base font-medium text-slate-900">{s.value}</span>
                    {i > 0 && <span className="ml-2 text-slate-500">{pct(s.value, steps[i - 1].value)} of the step before</span>}
                  </span>
                </div>
                <div className="mt-2 h-4 rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.max(s.value ? 2 : 0, (s.value / first) * 100)}%`, backgroundColor: s.color ?? (last ? ACCENT : MUTED) }}
                  />
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="mt-4 text-sm text-slate-500">No enquiries in this period.</p>
      )}
    </Card>
  );
}

/**
 * One bar split into shares, then each share with its count and percentage.
 * `rows` is [{ label, value }], ranked; colours step down one blue.
 */
export function ShareBar({ title, note, rows, action, empty = "Nothing to show yet." }) {
  const sorted = [...rows].filter((r) => r.value > 0).sort((a, b) => b.value - a.value);
  const total = sorted.reduce((t, r) => t + r.value, 0);
  const colored = sorted.map((r, i) => ({ ...r, color: RAMP[Math.min(i, RAMP.length - 1)] }));
  return (
    <Card title={title} note={note} action={action}>
      {total ? (
        <>
          <div className="mt-6 flex h-3 gap-[3px]" role="img" aria-label={`${title}: ${total} in total`}>
            {colored.map((r) => (
              <span
                key={r.label}
                title={`${r.label}: ${r.value} (${pct(r.value, total)})`}
                className="h-full rounded-full"
                style={{ width: `${(r.value / total) * 100}%`, minWidth: 6, backgroundColor: r.color }}
              />
            ))}
          </div>
          <ul className="mt-5 space-y-3">
            {colored.map((r) => (
              <li key={r.label} className="flex items-center gap-3 text-sm">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: r.color }} aria-hidden="true" />
                <span className="min-w-0 truncate text-slate-700" title={r.label}>
                  {r.label}
                </span>
                <span className="h-px min-w-4 flex-1 border-t border-dashed border-slate-300" aria-hidden="true" />
                <span className="font-medium tabular-nums text-slate-900">{r.value}</span>
                <span className="w-10 text-right tabular-nums text-slate-500">{pct(r.value, total)}</span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-4 text-sm text-slate-500">{empty}</p>
      )}
    </Card>
  );
}

/**
 * Ranked rows, each with its number and a thin bar below. `rows` is
 * [{ label, value, sub?, tone? }]. The top row is blue, the rest grey; tone
 * "alert" draws a bar red (e.g. cases waiting over a week). `ranked={false}`
 * keeps every bar grey (for rows in a fixed order).
 */
export function HBars({ title, rows, empty = "Nothing in this period.", note, action, ranked = true }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <Card title={title} note={note} action={action}>
      {rows.length ? (
        <ul className="mt-5 divide-y divide-slate-200">
          {rows.map((r, i) => (
            <li key={r.label} className="py-3 first:pt-0 last:pb-0">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate text-slate-700" title={r.label}>
                  {r.label}
                </span>
                <span className="shrink-0 tabular-nums">
                  <span className="font-medium text-slate-900">{r.value}</span>
                  {r.sub && <span className="text-slate-500"> {r.sub}</span>}
                </span>
              </div>
              <div className="mt-2 h-2.5 rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(r.value / max) * 100}%`,
                    backgroundColor: r.color ?? (r.tone === "alert" ? COLORS.red : ranked && i === 0 ? ACCENT : MUTED),
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-slate-500">{empty}</p>
      )}
    </Card>
  );
}

/**
 * A doughnut with the total in the middle and a legend of counts and shares.
 * `rows` is [{ label, value, color }]. Hovering a slice or a legend row shows it in the middle.
 */
export function Donut({ title, note, rows, centerLabel = "Total", action, empty = "Nothing to show yet.", className = "" }) {
  const [active, setActive] = useState(null);
  const shown = rows.filter((r) => r.value > 0);
  const total = shown.reduce((t, r) => t + r.value, 0);
  const R = 50;
  const C = 2 * Math.PI * R;
  const gap = shown.length > 1 ? 2.5 : 0;
  const slices = shown.map((r, i) => {
    const before = shown.slice(0, i).reduce((t, x) => t + x.value, 0);
    return { ...r, len: (r.value / total) * C, start: (before / total) * C };
  });
  const focus = active != null ? shown.find((r) => r.label === active) : null;

  return (
    <Card title={title} note={note} action={action} className={className}>
      {total ? (
        <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
          <div className="relative h-40 w-40 shrink-0">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label={`${title}: ${total}`}>
              <circle cx="60" cy="60" r={R} fill="none" stroke="#f1f5f9" strokeWidth="16" />
              {slices.map((r) => (
                <circle
                  key={r.label}
                  cx="60"
                  cy="60"
                  r={R}
                  fill="none"
                  stroke={r.color}
                  strokeWidth={active === r.label ? 20 : 16}
                  strokeDasharray={`${Math.max(0.5, r.len - gap)} ${C}`}
                  strokeDashoffset={-r.start}
                  className="cursor-pointer transition-[stroke-width] duration-150"
                  onMouseEnter={() => setActive(r.label)}
                  onMouseLeave={() => setActive(null)}
                >
                  <title>{`${r.label}: ${r.value} (${pct(r.value, total)})`}</title>
                </circle>
              ))}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-semibold tabular-nums text-slate-900">{focus ? focus.value : total}</span>
              <span className="mt-0.5 max-w-[6.5rem] truncate text-xs text-slate-500">{focus ? focus.label : centerLabel}</span>
            </div>
          </div>
          <ul className="w-full min-w-0 space-y-1">
            {shown.map((r) => (
              <li
                key={r.label}
                onMouseEnter={() => setActive(r.label)}
                onMouseLeave={() => setActive(null)}
                className={`grid grid-cols-[auto_1fr_auto_3rem] items-center gap-3 rounded-lg px-2 py-1.5 text-sm ${active === r.label ? "bg-slate-50" : ""}`}
              >
                <span className="h-3 w-3 rounded-[4px]" style={{ backgroundColor: r.color }} aria-hidden="true" />
                <span className="truncate text-slate-700">{r.label}</span>
                <span className="font-medium tabular-nums text-slate-900">{r.value}</span>
                <span className="text-right tabular-nums text-slate-500">{pct(r.value, total)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-4 text-sm text-slate-500">{empty}</p>
      )}
    </Card>
  );
}
