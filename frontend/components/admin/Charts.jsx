/**
 * Small, single-hue charts for the analytics page. One blue for every bar, so
 * there is no colour key to learn; values are written on or beside the bars
 * and shown on hover, and every time chart has a table view.
 */

/** Vertical bars over time for one measure (`series[i][field]`). */
export function TimeBars({ series, field, title, total }) {
  const max = Math.max(1, ...series.map((s) => s[field]));
  const labelEvery = Math.ceil(series.length / 8);
  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-5">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-semibold text-slate-900">{title}</span>
        <span className="text-2xl font-semibold tabular-nums text-slate-900">{total}</span>
      </figcaption>
      <div className="relative mt-4 h-40">
        {/* Recessive gridlines at 0, half and max */}
        {[0, 0.5, 1].map((t) => (
          <div key={t} className="absolute inset-x-0 border-t border-slate-100" style={{ bottom: `${t * 100}%` }}>
            <span className="absolute -top-2.5 left-0 bg-white pr-1 text-[0.65rem] tabular-nums text-slate-400">
              {Math.round(max * t)}
            </span>
          </div>
        ))}
        <div className="absolute inset-0 left-6 flex items-end gap-[2px]">
          {series.map((s) => (
            <div key={s.label} className="group relative flex h-full flex-1 items-end">
              <div
                className="w-full rounded-t-[4px] bg-blue-600 transition-colors group-hover:bg-blue-800"
                style={{ height: s[field] ? `${Math.max(3, (s[field] / max) * 100)}%` : 0 }}
              />
              <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs text-white group-hover:block">
                {s.label}: <strong>{s[field]}</strong>
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="ml-6 mt-1.5 flex gap-[2px] text-[0.65rem] text-slate-500">
        {series.map((s, i) => (
          <span key={s.label} className="flex-1 truncate text-center">
            {i % labelEvery === 0 ? s.label : ""}
          </span>
        ))}
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-xs font-semibold text-blue-700">Show as table</summary>
        <table className="mt-2 w-full text-xs">
          <tbody className="divide-y divide-slate-100">
            {series.map((s) => (
              <tr key={s.label}>
                <td className="py-1 text-slate-600">{s.label}</td>
                <td className="py-1 text-right tabular-nums">{s[field]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

/** Horizontal bars with the value written at the end; `rows` is [{ label, value }]. */
export function HBars({ title, rows, empty = "Nothing in this period.", note }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-5">
      <figcaption className="text-sm font-semibold text-slate-900">{title}</figcaption>
      {note && <p className="mt-0.5 text-xs text-slate-500">{note}</p>}
      {rows.length ? (
        <ul className="mt-4 space-y-2.5">
          {rows.map((r) => (
            <li
              key={r.label}
              className="grid grid-cols-[minmax(0,9rem)_1fr_2.5rem] items-center gap-3 text-sm"
              title={`${r.label}: ${r.value}`}
            >
              <span className="truncate text-slate-700">{r.label}</span>
              <span className="h-3 rounded-r-[4px] bg-slate-100">
                <span
                  className="block h-full rounded-r-[4px] bg-blue-600"
                  style={{ width: `${(r.value / max) * 100}%` }}
                />
              </span>
              <span className="text-right font-semibold tabular-nums text-slate-900">{r.value}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-slate-500">{empty}</p>
      )}
    </figure>
  );
}
