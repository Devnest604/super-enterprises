"use client";

import { ArrowLeft, CalendarCheck, Inbox, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useState } from "react";

import { CaseBadge } from "@/components/admin/CasePanel";
import { LEAD_TYPES } from "@/components/admin/leads";
import { Badge, dateTime, ListState, Panel, SearchBox, useAdminData } from "@/components/admin/ui";
import { BOOKING_STATUS, longDate } from "@/lib/bookings";
import { formatPrice } from "@/lib/site";

export default function Page() {
  return (
    <Suspense>
      <Customers />
    </Suspense>
  );
}

/** Find a customer by name, phone or email; `?phone=` opens their full history. */
function Customers() {
  const params = useSearchParams();
  const phone = params.get("phone");
  return phone ? <History phone={phone} /> : <Search />;
}

function Search() {
  const [q, setQ] = useState("");
  const onSearch = useCallback((v) => setQ(v), []);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">Search once to see everything a customer has asked for or booked.</p>
        <SearchBox placeholder="Name, phone or email" onSearch={onSearch} />
      </div>
      {q.length >= 2 ? (
        <Results q={q} />
      ) : (
        <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          Type at least two letters or digits.
        </p>
      )}
    </div>
  );
}

function Results({ q }) {
  const { data, error, reload } = useAdminData("/admin/customers", { q });
  return (
    <ListState data={data} error={error} reload={reload} empty="Nobody matches that.">
      {data && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Customer</th>
                <th className="hidden px-4 py-2.5 font-semibold sm:table-cell">Email</th>
                <th className="px-4 py-2.5 text-right font-semibold">Enquiries</th>
                <th className="px-4 py-2.5 text-right font-semibold">Bookings</th>
                <th className="hidden px-4 py-2.5 font-semibold md:table-cell">Last seen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((p) => (
                <tr key={p.key} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5">
                    <Link
                      href={`/admin/customers?phone=${encodeURIComponent(p.phone)}`}
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      {p.name}
                    </Link>
                    <span className="block text-slate-500">
                      {p.phone}
                      {p.account && " · has an account"}
                    </span>
                  </td>
                  <td className="hidden px-4 py-2.5 text-slate-700 sm:table-cell">{p.email ?? "–"}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{p.enquiries}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{p.bookings}</td>
                  <td className="hidden px-4 py-2.5 text-slate-600 md:table-cell">{p.last ? dateTime(p.last) : "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ListState>
  );
}

function History({ phone }) {
  const router = useRouter();
  const { data, error, reload } = useAdminData(`/admin/customers/${encodeURIComponent(phone)}`);
  const events = data
    ? [
        ...data.leads.map((l) => ({ at: l.created_at, kind: "lead", item: l })),
        ...data.bookings.map((b) => ({ at: b.created_at, kind: "booking", item: b })),
        ...data.accounts.map((a) => ({ at: a.created_at, kind: "account", item: a })),
      ].sort((a, b) => (a.at < b.at ? 1 : -1))
    : [];

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={() => router.push("/admin/customers")}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
      >
        <ArrowLeft size={15} /> Search customers
      </button>
      <ListState data={data && { items: [data] }} error={error} reload={reload}>
        {data && (
          <>
            <Panel>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xl font-semibold text-slate-900">{data.name || "Unknown name"}</p>
                  <p className="text-slate-600">
                    {data.phone}
                    {data.email && ` · ${data.email}`}
                  </p>
                </div>
                <p className="text-sm text-slate-600">
                  {data.leads.length} enquir{data.leads.length === 1 ? "y" : "ies"} · {data.bookings.length} booking
                  {data.bookings.length === 1 ? "" : "s"} ·{" "}
                  {data.accounts.length ? "has a website account" : "no account"}
                </p>
              </div>
            </Panel>
            <Panel title="Timeline">
              <ol className="space-y-4 border-l-2 border-slate-200 pl-5">
                {events.map((e) => (
                  <li key={`${e.kind}-${e.item.id}`} className="relative">
                    <span className="absolute -left-[1.85rem] top-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500">
                      {e.kind === "booking" ? (
                        <CalendarCheck size={13} />
                      ) : e.kind === "lead" ? (
                        <Inbox size={13} />
                      ) : (
                        <UserRound size={13} />
                      )}
                    </span>
                    <Event e={e} />
                  </li>
                ))}
              </ol>
            </Panel>
          </>
        )}
      </ListState>
    </div>
  );
}

function Event({ e }) {
  const x = e.item;
  const notes = (x.follow?.notes ?? []).filter((n) => !n.system);
  if (e.kind === "account") {
    return (
      <p className="text-sm">
        <span className="font-semibold">Created a website account</span>{" "}
        <span className="text-slate-500">· {dateTime(x.created_at)}</span>
      </p>
    );
  }
  const href =
    e.kind === "booking" ? "/admin/bookings" : x.type === "callback" ? "/admin/callbacks" : "/admin/enquiries";
  return (
    <div className="text-sm">
      <p className="flex flex-wrap items-center gap-2">
        <Link href={href} className="font-semibold text-blue-700 hover:underline">
          {e.kind === "booking"
            ? `Booking ${x.ref} · ${x.package.title}`
            : `${LEAD_TYPES[x.type]}${x.subject ? `: ${x.subject}` : ""}`}
        </Link>
        <span className="text-slate-500">· {dateTime(x.created_at)}</span>
        {e.kind === "booking" && (
          <Badge className={BOOKING_STATUS[x.status].className}>{BOOKING_STATUS[x.status].short}</Badge>
        )}
        <CaseBadge follow={x.follow} />
      </p>
      {e.kind === "booking" && (
        <p className="text-slate-600">
          Starts {longDate(x.start_date)} · {formatPrice(x.estimated_total, x.currency)}
        </p>
      )}
      {x.message && <p className="text-slate-600">{x.message}</p>}
      {x.follow?.closed_by_name && (
        <p className="text-slate-600">
          Closed by {x.follow.closed_by_name} ({x.follow.closed_via})
        </p>
      )}
      {notes.length > 0 && (
        <ul className="mt-1 space-y-0.5 text-slate-600">
          {notes.map((n, i) => (
            <li key={i}>
              <span className="font-medium text-slate-800">{n.by_name}:</span> {n.text}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
