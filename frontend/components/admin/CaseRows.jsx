import Link from "next/link";

import { DueLabel } from "./CasePanel";
import { LEAD_TYPES } from "./leads";
import { dateTime } from "./ui";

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
