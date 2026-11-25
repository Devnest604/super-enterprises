"use client";

import { Mail, MessageCircle, Phone } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useState } from "react";

import { LEAD_STATUS, LEAD_TYPES } from "@/components/admin/leads";
import { Badge, dateTime, FilterPills, ListState, Pager, SearchBox, useAdminData } from "@/components/admin/ui";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";
import { whatsappLink } from "@/lib/site";

const STATUS_FILTERS = [["new", "New"], ["contacted", "Contacted"], ["closed", "Closed"], ["", "All"]];
const TYPE_FILTERS = [["", "All types"], ["callback", "Callbacks"], ["contact", "Contact form"], ["service_enquiry", "Service enquiries"], ["trip_request", "Trip requests"]];
const DETAIL_KEYS = [
  ["preferred_time", "Best time"],
  ["preferred_contact", "Prefers"],
  ["service_slug", "Service"],
  ["package_slug", "Package"],
];

export default function Page() {
  return (
    <Suspense>
      <AdminLeads />
    </Suspense>
  );
}

function AdminLeads() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const status = params.get("status") ?? "new";
  const type = params.get("type") ?? "";
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, stale, reload, setData } = useAdminData("/admin/leads", { status, type, q, page });

  const setFilter = (key, value) => {
    const next = new URLSearchParams({ status, type, [key]: value });
    setPage(1);
    router.replace(`${pathname}?${next}`, { scroll: false });
  };
  const onSearch = useCallback((v) => {
    setQ(v);
    setPage(1);
  }, []);
  const replace = (updated) => setData((d) => ({ ...d, items: d.items.map((l) => (l.id === updated.id ? updated : l)) }));

  return (
    <div>
      <div className="mb-6 space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <FilterPills label="Status" value={status} onChange={(v) => setFilter("status", v)} options={STATUS_FILTERS} />
          <SearchBox placeholder="Name, phone, email or message" onSearch={onSearch} />
        </div>
        <FilterPills label="Type" value={type} onChange={(v) => setFilter("type", v)} options={TYPE_FILTERS} />
      </div>
      <ListState data={data} error={error} reload={reload} empty={q ? "No enquiries match your search." : "No enquiries here."}>
        {data && (
          <div className={`space-y-4 transition-opacity ${stale ? "opacity-50" : ""}`}>
            {data.items.map((l) => (
              <LeadRow key={l.id} lead={l} onChange={replace} />
            ))}
            <Pager page={data.page} pageSize={data.page_size} total={data.total} onPage={setPage} />
          </div>
        )}
      </ListState>
    </div>
  );
}

function LeadRow({ lead: l, onChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const setStatus = async (status) => {
    setBusy(true);
    setError(null);
    try {
      onChange(await api(`/admin/leads/${l.id}`, { method: "PATCH", body: { status } }));
    } catch (e) {
      setError(e.message || "Could not update");
    } finally {
      setBusy(false);
    }
  };

  const facts = [
    ...DETAIL_KEYS.filter(([k]) => l[k]).map(([k, label]) => [label, l[k]]),
    ...Object.entries(l.details ?? {}).map(([k, v]) => [k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()), v]),
  ];
  const digits = l.phone.replace(/\D/g, "");

  return (
    <article className={`rounded-[1.5rem] bg-white p-5 ring-1 ring-espresso/8 sm:p-6 ${l.status === "closed" ? "opacity-75" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-ink-muted">
            {LEAD_TYPES[l.type]} · {dateTime(l.created_at)}
          </p>
          <h2 className="mt-1 text-2xl leading-tight">{l.name}</h2>
        </div>
        <Badge className={LEAD_STATUS[l.status].className}>{LEAD_STATUS[l.status].label}</Badge>
      </div>

      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <a href={`tel:${l.phone}`} className="flex items-center gap-1.5 text-terracotta hover:underline">
          <Phone size={14} /> {l.phone}
        </a>
        {digits.length >= 10 && (
          <a
            href={whatsappLink(`Hello ${l.name}, this is Super Enterprises, Udupi, replying to your enquiry.`, digits.length === 10 ? `91${digits}` : digits)}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 text-terracotta hover:underline"
          >
            <MessageCircle size={14} /> WhatsApp
          </a>
        )}
        {l.email && (
          <a href={`mailto:${l.email}`} className="flex items-center gap-1.5 text-terracotta hover:underline">
            <Mail size={14} /> {l.email}
          </a>
        )}
      </div>

      {l.subject && <p className="mt-3 font-medium">{l.subject}</p>}
      {l.message && <p className="mt-1 whitespace-pre-line text-sm text-ink-muted">{l.message}</p>}
      {facts.length > 0 && (
        <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className="inline text-ink-muted">{k}: </dt>
              <dd className="inline">{v}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-espresso/10 pt-4">
        {l.status !== "contacted" && (
          <Button type="button" size="sm" variant={l.status === "new" ? "primary" : "outline"} disabled={busy} onClick={() => setStatus("contacted")}>
            Mark contacted
          </Button>
        )}
        {l.status !== "closed" && (
          <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => setStatus("closed")}>
            Close
          </Button>
        )}
        {l.status !== "new" && (
          <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => setStatus("new")}>
            Reopen
          </Button>
        )}
        {error && <span className="text-sm text-terracotta">{error}</span>}
      </div>
    </article>
  );
}
