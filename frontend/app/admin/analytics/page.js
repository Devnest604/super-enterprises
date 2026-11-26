"use client";

import { useState } from "react";

import { HBars, TimeBars } from "@/components/admin/Charts";
import { FilterPills, ListState, StatCard, useAdminData } from "@/components/admin/ui";
import { BOOKING_STATUS, longDate } from "@/lib/bookings";
import { formatPrice } from "@/lib/site";

const RANGES = [
  ["7", "7 days"],
  ["30", "30 days"],
  ["90", "3 months"],
  ["365", "12 months"],
];
const toRows = (obj, label = (k) => k) =>
  Object.entries(obj)
    .map(([k, v]) => ({ label: label(k), value: v }))
    .sort((a, b) => b.value - a.value);

/** Business analytics: bookings, callbacks and enquiries over time, and how the team handled them. */
export default function Analytics() {
  const [days, setDays] = useState("30");
  const { data, error, stale, reload } = useAdminData("/admin/analytics", { days });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          {data ? `${longDate(data.start)} to ${longDate(data.end)}` : "Loading…"} · counted by the day each request
          came in.
        </p>
        <FilterPills label="Period" value={days} onChange={setDays} options={RANGES} />
      </div>

      <ListState data={data && { items: [data] }} error={error} reload={reload}>
        {data && (
          <div className={`space-y-6 ${stale ? "opacity-60" : ""}`}>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <StatCard label="Booking requests" value={data.totals.bookings} tone="blue" />
              <StatCard label="Callback requests" value={data.totals.callbacks} tone="blue" />
              <StatCard label="Enquiries" value={data.totals.enquiries} tone="blue" />
              <StatCard
                label="Cases closed"
                value={data.totals.closed}
                tone="green"
                hint={`${data.totals.open} still open`}
              />
              <StatCard
                label="Value of open & confirmed requests"
                value={formatPrice(data.totals.estimated_value)}
                hint="Estimate: package price × adults"
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <TimeBars series={data.series} field="bookings" title="Booking requests" total={data.totals.bookings} />
              <TimeBars
                series={data.series}
                field="callbacks"
                title="Callback requests"
                total={data.totals.callbacks}
              />
              <TimeBars series={data.series} field="enquiries" title="Enquiries" total={data.totals.enquiries} />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <HBars
                title="Who attended the callbacks"
                note="The team member each callback request was given to."
                rows={data.callbacks_by_member.map((r) => ({ label: r.name, value: r.count }))}
              />
              <HBars
                title="Booking requests by status"
                rows={toRows(data.bookings_by_status, (k) => BOOKING_STATUS[k]?.short ?? k)}
              />
              <HBars
                title="Most requested packages"
                rows={data.top_packages.map((r) => ({ label: r.title, value: r.count }))}
              />
              <HBars title="How cases were closed" rows={toRows(data.closed_via)} />
              <HBars title="Enquiries by type" rows={toRows(data.leads_by_type)} />
            </div>

            <section className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <h2 className="px-5 pt-4 text-sm font-semibold text-slate-900">Team performance</h2>
              <p className="px-5 text-xs text-slate-500">
                For requests that came in during this period. &ldquo;Became bookings&rdquo; counts enquiries whose phone
                number later made a booking request.
              </p>
              <table className="mt-3 w-full min-w-[44rem] text-sm">
                <thead className="bg-slate-50 text-left text-slate-600">
                  <tr>
                    <th className="px-5 py-2.5 font-semibold">Team member</th>
                    <th className="px-5 py-2.5 text-right font-semibold">Cases taken</th>
                    <th className="px-5 py-2.5 text-right font-semibold">Still open</th>
                    <th className="px-5 py-2.5 text-right font-semibold">Closed</th>
                    <th className="px-5 py-2.5 text-right font-semibold">Callbacks</th>
                    <th className="px-5 py-2.5 text-right font-semibold">Avg. first contact</th>
                    <th className="px-5 py-2.5 text-right font-semibold">Became bookings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.team.map((p) => (
                    <tr key={p.id}>
                      <td className="px-5 py-2.5">
                        <span className="font-semibold">{p.name}</span>
                        <span className="ml-2 text-xs text-slate-500">{p.role === "admin" ? "Admin" : "Employee"}</span>
                      </td>
                      <td className="px-5 py-2.5 text-right tabular-nums">{p.taken}</td>
                      <td className="px-5 py-2.5 text-right tabular-nums">{p.open}</td>
                      <td className="px-5 py-2.5 text-right tabular-nums">{p.closed}</td>
                      <td className="px-5 py-2.5 text-right tabular-nums">{p.callbacks}</td>
                      <td className="px-5 py-2.5 text-right tabular-nums">
                        {p.avg_first_contact_hours == null
                          ? "–"
                          : p.avg_first_contact_hours < 1
                            ? `${Math.round(p.avg_first_contact_hours * 60)} min`
                            : `${p.avg_first_contact_hours} h`}
                      </td>
                      <td className="px-5 py-2.5 text-right tabular-nums">{p.converted}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!data.team.length && (
                <p className="px-5 pb-4 text-sm text-slate-500">No team members yet. Add employees on the Team page.</p>
              )}
            </section>
          </div>
        )}
      </ListState>
    </div>
  );
}
