"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { LEAD_TYPES } from "@/components/admin/leads";
import { Badge, dateTime, ListState, Panel, useAdminData } from "@/components/admin/ui";
import { BOOKING_STATUS, longDate } from "@/lib/bookings";

export default function AdminOverview() {
  const { data, error, reload } = useAdminData("/admin/stats");

  return (
    <ListState data={data && { items: [data] }} error={error} reload={reload}>
      {data && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat href="/admin/bookings?status=pending" value={data.bookings_pending} label="Requests to confirm" urgent={data.bookings_pending > 0} />
            <Stat href="/admin/leads?status=new" value={data.leads_new} label="New enquiries" urgent={data.leads_new > 0} />
            <Stat href="/admin/reviews?status=pending" value={data.reviews_pending} label="Reviews to check" urgent={data.reviews_pending > 0} />
            <Stat href="/admin/bookings?status=confirmed" value={data.bookings_upcoming} label="Upcoming confirmed trips" note={`${data.bookings_week} requests in the last 7 days · ${data.packages_active} live packages · ${data.users} accounts`} />
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            <Panel title="Latest booking requests" action={<More href="/admin/bookings" />}>
              {data.recent_bookings.length === 0 ? (
                <p className="text-ink-muted">No booking requests yet.</p>
              ) : (
                <ul className="divide-y divide-espresso/8">
                  {data.recent_bookings.map((b) => (
                    <li key={b.id} className="flex items-start justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{b.package.title}</p>
                        <p className="text-sm text-ink-muted">
                          {b.ref} · {b.name} · starts {longDate(b.start_date)}
                        </p>
                      </div>
                      <Badge className={BOOKING_STATUS[b.status].className}>{BOOKING_STATUS[b.status].short}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
            <Panel title="New enquiries" action={<More href="/admin/leads" />}>
              {data.recent_leads.length === 0 ? (
                <p className="text-ink-muted">Nothing waiting. All enquiries have been handled.</p>
              ) : (
                <ul className="divide-y divide-espresso/8">
                  {data.recent_leads.map((l) => (
                    <li key={l.id} className="flex items-start justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {l.name} · <a href={`tel:${l.phone}`} className="hover:text-terracotta">{l.phone}</a>
                        </p>
                        <p className="truncate text-sm text-ink-muted">{l.subject || l.service_slug || l.package_slug || l.preferred_time || "—"}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <Badge className="bg-sand text-espresso">{LEAD_TYPES[l.type]}</Badge>
                        <p className="mt-1 text-xs text-ink-muted">{dateTime(l.created_at)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </div>
      )}
    </ListState>
  );
}

function Stat({ href, value, label, note, urgent }) {
  return (
    <Link href={href} className="group rounded-[2rem] bg-white p-6 ring-1 ring-espresso/8 transition hover:ring-terracotta/40">
      <p className={`font-serif text-5xl lining-nums ${urgent ? "text-terracotta" : ""}`}>{value}</p>
      <p className="mt-2 font-medium">{label}</p>
      {note && <p className="mt-1 text-xs text-ink-muted">{note}</p>}
    </Link>
  );
}

function More({ href }) {
  return (
    <Link href={href} className="flex items-center gap-1 text-sm font-semibold text-terracotta hover:underline">
      See all <ArrowRight size={14} />
    </Link>
  );
}
