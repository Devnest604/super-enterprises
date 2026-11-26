"use client";

import { ArrowUpRight, BellRing, CalendarClock, CircleCheck, Hourglass, PhoneCall } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { CASE_STATUS } from "@/components/admin/CasePanel";
import CaseRows, { CaseTable } from "@/components/admin/CaseRows";
import { pct } from "@/components/admin/Charts";
import { FilterPills, ListState, Panel, StatCard, useAdminData } from "@/components/admin/ui";
import { useAuth } from "@/components/auth/AuthProvider";
import { istDate } from "@/lib/trip";

const TYPES = [
  ["enquiries", "Enquiries", "/admin/enquiries"],
  ["callbacks", "Callbacks", "/admin/callbacks"],
  ["bookings", "Booking requests", "/admin/bookings"],
];

/** Today's work: what is waiting, what is due, and how cases were closed. Admins and employees. */
export default function Overview() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [scope, setScope] = useState(isAdmin ? "all" : "mine");
  const { data, error, reload } = useAdminData("/admin/overview", { mine: scope === "mine" ? "true" : "" });
  const { data: notes } = useAdminData("/admin/notes");
  const today = istDate();
  const reminders = (notes ?? []).filter((n) => n.remind_on && n.remind_on <= today && (n.mine || !isAdmin));
  const board = isAdmin ? [] : (notes ?? []).slice(0, 3);
  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Asia/Kolkata",
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-medium text-slate-900">{todayLabel}</h2>
          <p className="mt-2 text-sm text-slate-500">
            {scope === "mine" ? "Cases handled by you" : "All cases across the team"}. Pending means nobody has followed up
            yet.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <FilterPills
            label="Show"
            value={scope}
            onChange={setScope}
            options={[
              ["mine", "Only mine"],
              ["all", "Everyone"],
            ]}
          />
          {isAdmin && (
            <Link
              href="/admin/analytics"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-700 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-800"
            >
              Business analytics <ArrowUpRight size={15} />
            </Link>
          )}
        </div>
      </div>

      <ListState data={data && { items: [data] }} error={error} reload={reload}>
        {data && <Board data={data} isAdmin={isAdmin} reminders={reminders} board={board} />}
      </ListState>
    </div>
  );
}

function Board({ data, isAdmin, reminders, board }) {
  const sum = (k) => TYPES.reduce((t, [key]) => t + data[key][k], 0);
  const totalOf = (key) => data[key].pending + data[key].in_progress + data[key].closed;
  const all = sum("pending") + sum("in_progress") + sum("closed");

  return (
    <div className="space-y-6">
      {isAdmin && data.reviews_pending > 0 && (
        <Link
          href="/admin/reviews"
          className="flex items-center justify-between gap-3 rounded-2xl bg-amber-50 px-5 py-3 text-sm text-amber-900 ring-1 ring-amber-200 transition-colors hover:bg-amber-100"
        >
          <span>
            {data.reviews_pending} customer review{data.reviews_pending === 1 ? " is" : "s are"} waiting for approval
          </span>
          <span className="inline-flex items-center gap-1 font-medium">
            Review now <ArrowUpRight size={15} />
          </span>
        </Link>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          tone="amber"
          icon={Hourglass}
          label="Pending"
          value={sum("pending")}
          hint={<span className="text-slate-500">{data.unassigned_total} not taken by anyone</span>}
        />
        <StatCard
          tone="violet"
          icon={PhoneCall}
          label="In progress"
          value={sum("in_progress")}
          hint={<span className="text-slate-500">{data.due.length} due today or overdue</span>}
        />
        <StatCard
          tone="green"
          icon={CircleCheck}
          label="Closed"
          value={sum("closed")}
          hint={<span className="text-slate-500">{pct(sum("closed"), all)} of all cases</span>}
        />
        <StatCard
          tone="blue"
          icon={CalendarClock}
          label="Bookings awaiting an answer"
          value={data.bookings_awaiting_answer}
          href="/admin/bookings"
          hint={<span className="text-slate-500">Confirm or decline them</span>}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel
          title={`Follow-ups due today or overdue (${data.due.length})`}
          action={<More href="/admin/follow-ups" />}
          className="xl:col-span-2"
        >
          <CaseTable rows={data.due} empty="Nothing due today." />
        </Panel>

        <div className="space-y-4">
          <Panel title={`Not taken yet (${data.unassigned_total})`}>
            <CaseRows rows={data.unassigned} empty="Every new case has someone on it." />
          </Panel>
          {reminders.length > 0 && (
            <Panel title="Note reminders" action={<More href="/admin/notes" />}>
              <ul className="space-y-3 text-sm">
                {reminders.map((n) => (
                  <li key={n.id} className="flex gap-3">
                    <BellRing size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-slate-500" />
                    <span>
                      <span className="block font-medium text-slate-900">{n.title || n.body.slice(0, 60)}</span>
                      {n.title && n.body && <span className="line-clamp-2 text-slate-600">{n.body}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
          {board.length > 0 && (
            <Panel title="Notice board" action={<More href="/admin/notes" />}>
              <ul className="space-y-3 text-sm">
                {board.map((n) => (
                  <li key={n.id}>
                    <p className="font-medium text-slate-900">{n.title}</p>
                    <p className="line-clamp-2 text-slate-600">{n.body}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>

      <Panel title="Cases by type and status">
          <div className="-mx-5 overflow-x-auto sm:-mx-6">
            <table className="w-full min-w-[32rem] text-sm">
              <thead className="text-left text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="px-5 pb-3 font-medium sm:pl-6">Type</th>
                  {Object.values(CASE_STATUS).map((s) => (
                    <th key={s.label} className="px-3 pb-3 text-right font-medium">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} aria-hidden="true" />
                        {s.label}
                      </span>
                    </th>
                  ))}
                  <th className="px-5 pb-3 text-right font-medium sm:pr-6">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {TYPES.map(([key, label, href]) => (
                  <tr key={key}>
                    <td className="px-5 py-3 sm:pl-6">
                      <Link href={href} className="font-medium text-slate-900 hover:text-blue-700">
                        {label}
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">{data[key].pending}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{data[key].in_progress}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{data[key].closed}</td>
                    <td className="px-5 py-3 text-right font-medium tabular-nums sm:pr-6">{totalOf(key)}</td>
                  </tr>
                ))}
                <tr className="border-t border-slate-300">
                  <td className="px-5 py-3 font-medium sm:pl-6">All cases</td>
                  <td className="px-3 py-3 text-right font-medium tabular-nums">{sum("pending")}</td>
                  <td className="px-3 py-3 text-right font-medium tabular-nums">{sum("in_progress")}</td>
                  <td className="px-3 py-3 text-right font-medium tabular-nums">{sum("closed")}</td>
                  <td className="px-5 py-3 text-right font-medium tabular-nums sm:pr-6">{all}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Panel>
    </div>
  );
}

function More({ href }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-blue-700">
      View all <ArrowUpRight size={15} />
    </Link>
  );
}
