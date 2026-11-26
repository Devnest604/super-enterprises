import Link from "next/link";

import { CASE_STATUS, DueLabel } from "./CasePanel";
import { LEAD_TYPES } from "./leads";
import { Badge, dateTime } from "./ui";

const caseHref = (r) =>
  r.kind === "bookings" ? "/admin/bookings" : r.type === "callback" ? "/admin/callbacks" : "/admin/enquiries";
const caseLabel = (r) => (r.kind === "bookings" ? "Booking" : LEAD_TYPES[r.type]);

/** Compact case rows (overview and follow-ups), linking to the list the case lives in. */
export default function CaseRows({ rows, empty, due = false }) {
  if (!rows.length) return <p className="text-sm text-slate-500">{empty}</p>;
  return (
    <ul className="divide-y divide-slate-100">
      {rows.map((r) => (
        <li key={`${r.kind}-${r.id}`}>
          <Link href={caseHref(r)} className="flex items-center justify-between gap-4 py-2.5 hover:bg-slate-50">
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-slate-900">
                {r.name} <span className="font-normal text-slate-500">· {r.phone}</span>
              </span>
              <span className="block truncate text-xs text-slate-500">
                {caseLabel(r)}
                {r.subject ? ` · ${r.subject}` : ""}
                {r.assigned_name ? ` · ${r.assigned_name}` : ""}
              </span>
            </span>
            <span className="shrink-0 text-right">
              {due ? (
                <DueLabel due={r.due_at} />
              ) : (
                <span className="text-xs text-slate-500">{dateTime(r.created_at)}</span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The same cases as a table: customer, what it is, who has it, when to call back, status. */
export function CaseTable({ rows, empty }) {
  if (!rows.length) return <p className="text-sm text-slate-500">{empty}</p>;
  return (
    <div className="-mx-5 overflow-x-auto sm:-mx-6">
      <table className="w-full min-w-[40rem] text-sm">
        <thead className="text-left text-slate-500">
          <tr className="border-b border-slate-200">
            <th className="px-5 pb-3 font-medium sm:pl-6">Customer</th>
            <th className="px-3 pb-3 font-medium">Request</th>
            <th className="px-3 pb-3 font-medium">Handled by</th>
            <th className="px-3 pb-3 font-medium">Call back</th>
            <th className="px-5 pb-3 font-medium sm:pr-6">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {rows.map((r) => {
            const s = CASE_STATUS[r.status] ?? CASE_STATUS.pending;
            return (
              <tr key={`${r.kind}-${r.id}`} className="transition-colors hover:bg-slate-50">
                <td className="px-5 py-3.5 sm:pl-6">
                  <Link href={caseHref(r)} className="font-medium text-slate-900 hover:text-blue-700">
                    {r.name}
                  </Link>
                  <span className="block text-xs text-slate-500">{r.phone}</span>
                </td>
                <td className="max-w-[14rem] px-3 py-3.5">
                  <span className="block text-slate-800">{caseLabel(r)}</span>
                  {r.subject && <span className="block truncate text-xs text-slate-500">{r.subject}</span>}
                </td>
                <td className="px-3 py-3.5 text-slate-700">
                  {r.assigned_name ?? <span className="text-slate-400">Not taken</span>}
                </td>
                <td className="px-3 py-3.5">
                  <DueLabel due={r.due_at} />
                </td>
                <td className="px-5 py-3.5 sm:pr-6">
                  <Badge className={s.className}>{s.label}</Badge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
