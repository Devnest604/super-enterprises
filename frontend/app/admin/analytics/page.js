"use client";

import { CalendarCheck, Inbox, IndianRupee, Timer } from "lucide-react";
import { useState } from "react";

import { COLORS, Delta, Donut, Figure, Funnel, HBars, pct, ShareBar, TrendChart } from "@/components/admin/Charts";
import { FilterPills, ListState, Panel, StatCard, Tabs, useAdminData } from "@/components/admin/ui";
import { BOOKING_STATUS, longDate } from "@/lib/bookings";
import { formatPrice } from "@/lib/site";

const RANGES = [
  ["7", "7 days"],
  ["30", "30 days"],
  ["90", "3 months"],
  ["365", "12 months"],
];
const PERIOD = { 7: "7 days", 30: "30 days", 90: "3 months", 365: "12 months" };
const VIEWS = [
  ["growth", "Growth"],
  ["bookings", "Bookings"],
  ["team", "Team"],
];
const CATEGORY = { india: "India", international: "International", "umrah-hajj": "Umrah & Hajj", other: "Other" };
const CATEGORY_COLORS = { india: COLORS.blue, international: COLORS.orange, "umrah-hajj": COLORS.aqua, other: COLORS.grey };
const OUTCOMES = { confirmed: COLORS.green, pending: COLORS.amber, declined: COLORS.red, cancelled: COLORS.grey };
// Fresh cases green, then amber, orange and red as they wait longer.
const AGE_COLORS = [COLORS.aqua, COLORS.amber, COLORS.orange, COLORS.red];

const toRows = (obj) => Object.entries(obj).map(([label, value]) => ({ label, value }));
const hours = (h) => (h == null ? "–" : h < 1 ? `${Math.round(h * 60)} min` : `${h} h`);
const initials = (name) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/**
 * Business analytics for the owner. Four headline figures compared with the
 * previous period, then one of three short views: Growth, Bookings or Team.
 */
export default function Analytics() {
  const [days, setDays] = useState("30");
  const { data, error, stale, reload } = useAdminData("/admin/analytics", { days });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-medium text-slate-900">Last {PERIOD[days]}</h2>
          <p className="mt-2 text-sm text-slate-500">
            {data
              ? `${longDate(data.start)} to ${longDate(data.end)}, compared with ${longDate(data.previous_start)} to ${longDate(data.previous_end)}`
              : "Loading…"}
          </p>
        </div>
        <FilterPills label="Period" value={days} onChange={setDays} options={RANGES} />
      </div>

      <ListState data={data && { items: [data] }} error={error} reload={reload}>
        {data && <Report data={data} stale={stale} period={PERIOD[days]} />}
      </ListState>
    </div>
  );
}

function Report({ data, stale, period }) {
  const [view, setView] = useState("growth");
  const now = data.summary;
  const before = data.previous;
  const t = data.totals;
  const delta = (k, better) => <Delta current={now[k]} previous={before[k]} better={better} period={period} />;

  return (
    <div className={`space-y-6 ${stale ? "opacity-60" : ""}`}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard tone="blue" icon={Inbox} label="Requests" value={now.requests} hint={delta("requests", "up")} />
        <StatCard
          tone="green"
          icon={CalendarCheck}
          label="Trips confirmed"
          value={now.confirmed}
          hint={delta("confirmed", "up")}
        />
        <StatCard
          tone="violet"
          icon={IndianRupee}
          label="Confirmed booking value"
          value={formatPrice(now.confirmed_value)}
          hint={delta("confirmed_value", "up")}
        />
        <StatCard
          tone="amber"
          icon={Timer}
          label="Time to first contact"
          value={hours(now.avg_first_contact_hours)}
          hint={delta("avg_first_contact_hours", "down")}
        />
      </div>

      <Tabs label="Analytics views" value={view} onChange={setView} tabs={VIEWS} />

      {view === "growth" && <Growth data={data} period={period} />}
      {view === "bookings" && <Bookings data={data} />}
      {view === "team" && <Team data={data} />}
    </div>
  );
}

function Growth({ data, period }) {
  const t = data.totals;
  return (
    <div className="space-y-4">
      <TrendChart
        title="Requests over time"
        note="Enquiries, callbacks and booking requests together"
        series={data.series.map((s) => ({ label: s.label, value: s.requests, previous: s.previous }))}
        valueLabel={`Last ${period}`}
        previousLabel={`Previous ${period}`}
      />
      <div className="grid gap-4 lg:grid-cols-5">
        <Funnel
          className="lg:col-span-3"
          title="From enquiry to trip"
          note="Enquiries and callbacks whose phone number later made a booking request, and how many were confirmed"
          steps={data.funnel.map((s, i) => ({ ...s, color: [COLORS.blue, COLORS.violet, COLORS.green][i] }))}
        />
        <Donut
          className="lg:col-span-2"
          title="Requests by type"
          centerLabel="Requests"
          rows={[
            { label: "Enquiries", value: t.enquiries, color: COLORS.aqua },
            { label: "Callbacks", value: t.callbacks, color: COLORS.orange },
            { label: "Booking requests", value: t.bookings, color: COLORS.blue },
          ]}
          empty="No requests in this period."
        />
      </div>
    </div>
  );
}

function Bookings({ data }) {
  const t = data.totals;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <Donut
          title="Booking requests by outcome"
          centerLabel="Requests"
          rows={Object.entries(OUTCOMES).map(([k, color]) => ({
            label: BOOKING_STATUS[k].short,
            value: data.bookings_by_status[k] ?? 0,
            color,
          }))}
          empty="No booking requests in this period."
        />
        <Donut
          title="Bookings by category"
          centerLabel="Requests"
          rows={Object.entries(data.bookings_by_category).map(([k, value]) => ({
            label: CATEGORY[k] ?? k,
            value,
            color: CATEGORY_COLORS[k] ?? COLORS.grey,
          }))}
          empty="No booking requests in this period."
        />
        <Panel title="Booking value">
          <div className="space-y-5">
            <Figure value={formatPrice(data.summary.confirmed_value)} label="Confirmed" />
            <Figure value={formatPrice(t.pending_value)} label="Waiting for an answer" sub="Confirm or decline these first" />
            <Figure value={formatPrice(t.average_value)} label="Average request" sub="Package price × adults, before final pricing" />
          </div>
        </Panel>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <HBars title="Top destinations" rows={data.top_destinations.map((d) => ({ label: d.name, value: d.count }))} />
        <HBars title="Most requested packages" rows={data.top_packages.map((p) => ({ label: p.title, value: p.count }))} />
      </div>
    </div>
  );
}

function Team({ data }) {
  const r = data.response;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Response speed">
          <div className="space-y-5">
            <Figure
              value={hours(r.avg_hours)}
              label="Average time to first contact"
              sub={r.median_hours != null ? `Half are contacted within ${hours(r.median_hours)}` : null}
            />
            <Figure
              value={pct(r.within_2h, r.contacted)}
              label="Contacted within 2 hours"
              sub={`${r.within_2h} of ${r.contacted} contacted cases`}
            />
            <Figure value={r.not_contacted} label="Still waiting for a first contact" sub="Open cases nobody has noted a call on" />
          </div>
        </Panel>
        <HBars
          title="Open cases by age"
          note="Every open case, however old"
          rows={data.backlog.map((b, i) => ({ ...b, color: AGE_COLORS[i] }))}
        />
        <ShareBar title="How cases were closed" rows={toRows(data.closed_via)} empty="No cases closed in this period." />
      </div>

      <Panel title="Team performance">
        <p className="-mt-2 mb-4 text-sm text-slate-500">
          For requests that came in during this period. &ldquo;Became bookings&rdquo; counts enquiries whose phone number
          later made a booking request.
        </p>
        {data.team.length ? (
          <div className="-mx-5 overflow-x-auto sm:-mx-6">
            <table className="w-full min-w-[52rem] text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium sm:pl-6">Team member</th>
                  <th className="px-3 py-3 text-right font-medium">Cases taken</th>
                  <th className="px-3 py-3 text-right font-medium">Still open</th>
                  <th className="px-3 py-3 text-right font-medium">Closed</th>
                  <th className="px-3 py-3 text-right font-medium">Callbacks</th>
                  <th className="px-3 py-3 text-right font-medium">First contact</th>
                  <th className="px-3 py-3 text-right font-medium">Within 2 h</th>
                  <th className="px-5 py-3 text-right font-medium sm:pr-6">Became bookings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.team.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-5 py-3 sm:pl-6">
                      <span className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-800">
                          {initials(p.name)}
                        </span>
                        <span>
                          <span className="block font-medium text-slate-900">{p.name}</span>
                          <span className="block text-xs text-slate-500">{p.role === "admin" ? "Admin" : "Employee"}</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">{p.taken}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{p.open}</td>
                    <td className="px-3 py-3 text-right font-medium tabular-nums">{p.closed}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{p.callbacks}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{hours(p.avg_first_contact_hours)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{pct(p.within_2h, p.contacted)}</td>
                    <td className="px-5 py-3 text-right tabular-nums sm:pr-6">{p.converted}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-500">No team members yet. Add employees on the Team page.</p>
        )}
      </Panel>
    </div>
  );
}
