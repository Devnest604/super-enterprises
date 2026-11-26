"use client";

import Link from "next/link";
import { useState } from "react";

import CaseRows from "@/components/admin/CaseRows";
import { FilterPills, ListState, Panel, StatCard, useAdminData } from "@/components/admin/ui";
import { useAuth } from "@/components/auth/AuthProvider";
import { istDate } from "@/lib/trip";

export default function Overview() {
  const { user } = useAuth();
  const [scope, setScope] = useState(user?.role === "admin" ? "all" : "mine");
  const { data, error, reload } = useAdminData("/admin/overview", { mine: scope === "mine" ? "true" : "" });
  const { data: notes } = useAdminData("/admin/notes");
  const today = istDate();
  const reminders = (notes ?? []).filter(
    (n) => n.remind_on && n.remind_on <= today && (n.mine || user?.role !== "admin"),
  );
  const board = user?.role === "admin" ? [] : (notes ?? []).slice(0, 3);

  return (
    <ListState data={data && { items: [data] }} error={error} reload={reload}>
      {data && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              {scope === "mine" ? "Cases handled by you." : "All cases across the team."} Pending means nobody has
              followed up yet.
            </p>
            <FilterPills
              label="Show"
              value={scope}
              onChange={setScope}
              options={[
                ["mine", "Only mine"],
                ["all", "Everyone"],
              ]}
            />
          </div>

          <Totals data={data} />

          {user?.role === "admin" && data.reviews_pending > 0 && (
            <Link href="/admin/reviews" className="block rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 hover:border-amber-300">
              {data.reviews_pending} customer review{data.reviews_pending === 1 ? " is" : "s are"} waiting for approval.{" "}
              <span className="font-semibold underline">Review now</span>
            </Link>
          )}

          {reminders.length > 0 && (
            <Panel title="Note reminders for today" action={<More href="/admin/notes" />}>
              <ul className="space-y-1.5 text-sm">
                {reminders.map((n) => (
                  <li key={n.id}>
                    <span className="font-semibold">{n.title || n.body.slice(0, 60)}</span>
                    {n.title && n.body && <span className="text-slate-600"> · {n.body.slice(0, 90)}</span>}
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <div className="grid gap-6 xl:grid-cols-2">
            <Panel
              title={`Follow-ups due today or overdue (${data.due.length})`}
              action={<More href="/admin/follow-ups" />}
            >
              <CaseRows rows={data.due} empty="Nothing due. Well done." due />
            </Panel>
            <Panel title={`New, not taken yet (${data.unassigned_total})`}>
              <CaseRows rows={data.unassigned} empty="Every new case has someone on it." />
            </Panel>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <Panel title="How closed cases were closed">
              <ClosedVia via={data.closed_via} />
            </Panel>
            {board.length > 0 && (
              <Panel title="Notice board" action={<More href="/admin/notes" />}>
                <ul className="space-y-3 text-sm">
                  {board.map((n) => (
                    <li key={n.id}>
                      <p className="font-semibold">{n.title}</p>
                      <p className="line-clamp-2 text-slate-600">{n.body}</p>
                    </li>
                  ))}
                </ul>
              </Panel>
            )}
          </div>
        </div>
      )}
    </ListState>
  );
}

function Totals({ data }) {
  const groups = [
    ["Enquiries", data.enquiries, "/admin/enquiries"],
    ["Callbacks", data.callbacks, "/admin/callbacks"],
    ["Bookings", data.bookings, "/admin/bookings"],
  ];
  const sum = (k) => groups.reduce((t, [, g]) => t + g[k], 0);
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pending" value={sum("pending")} tone="amber" hint="Not followed up yet" />
        <StatCard label="In progress" value={sum("in_progress")} tone="blue" hint="Someone is on it" />
        <StatCard label="Closed" value={sum("closed")} tone="green" hint="Follow-up finished" />
        <StatCard
          label="Bookings awaiting an answer"
          value={data.bookings_awaiting_answer}
          tone={data.bookings_awaiting_answer ? "red" : "slate"}
          hint="Confirm or decline"
          href="/admin/bookings"
        />
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[32rem] text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Type</th>
              <th className="px-4 py-2.5 text-right font-semibold">Pending</th>
              <th className="px-4 py-2.5 text-right font-semibold">In progress</th>
              <th className="px-4 py-2.5 text-right font-semibold">Closed</th>
              <th className="px-4 py-2.5 text-right font-semibold">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {groups.map(([label, g, href]) => (
              <tr key={label}>
                <td className="px-4 py-2.5">
                  <Link href={href} className="font-semibold text-blue-700 hover:underline">
                    {label}
                  </Link>
                </td>
                <td className="px-4 py-2.5 text-right tabular-nums">{g.pending}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{g.in_progress}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{g.closed}</td>
                <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                  {g.pending + g.in_progress + g.closed}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function ClosedVia({ via }) {
  const rows = Object.entries(via).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...rows.map(([, n]) => n));
  if (!rows.length) return <p className="text-sm text-slate-500">No closed cases yet.</p>;
  return (
    <ul className="space-y-2.5">
      {rows.map(([label, n]) => (
        <li key={label} className="grid grid-cols-[10rem_1fr_2.5rem] items-center gap-3 text-sm">
          <span className="truncate text-slate-700" title={label}>
            {label}
          </span>
          <span className="h-2.5 rounded-full bg-slate-100">
            <span className="block h-full rounded-full bg-blue-600" style={{ width: `${(n / max) * 100}%` }} />
          </span>
          <span className="text-right font-semibold tabular-nums">{n}</span>
        </li>
      ))}
    </ul>
  );
}

function More({ href }) {
  return (
    <Link href={href} className="text-sm font-semibold text-blue-700 hover:underline">
      View all
    </Link>
  );
}
