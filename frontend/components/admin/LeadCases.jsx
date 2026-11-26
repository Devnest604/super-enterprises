"use client";

import { Mail } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import CaseList from "./CaseList";
import { LEAD_TYPES } from "./leads";
import { FilterPills } from "./ui";

const DETAIL_KEYS = [
  ["preferred_time", "Best time"],
  ["preferred_contact", "Prefers"],
  ["service_slug", "Service"],
  ["package_slug", "Package"],
];
const ENQUIRY_TYPES = [
  ["", "All types"],
  ["contact", "Contact form"],
  ["service_enquiry", "Service"],
  ["trip_request", "Trip request"],
];

function LeadDetails({ lead: l }) {
  const facts = [
    ...DETAIL_KEYS.filter(([k]) => l[k]).map(([k, label]) => [label, l[k]]),
    ...Object.entries(l.details ?? {}).map(([k, v]) => [k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()), v]),
  ];
  return (
    <div className="text-sm">
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-slate-600">
        <span>{LEAD_TYPES[l.type]}</span>
        {l.email && (
          <a href={`mailto:${l.email}`} className="inline-flex items-center gap-1.5 text-blue-700 hover:underline">
            <Mail size={14} /> {l.email}
          </a>
        )}
        <Link href={`/admin/customers?phone=${encodeURIComponent(l.phone)}`} className="text-blue-700 hover:underline">
          Customer history
        </Link>
      </div>
      {l.subject && <p className="mt-2 font-semibold text-slate-900">{l.subject}</p>}
      {l.message && <p className="mt-1 whitespace-pre-line text-slate-700">{l.message}</p>}
      {facts.length > 0 && (
        <dl className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className="inline text-slate-500">{k}: </dt>
              <dd className="inline text-slate-800">{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

/** Enquiries (contact, service, trip requests) or callbacks, with their follow-ups. */
export default function LeadCases({ group }) {
  const [type, setType] = useState("");
  const callbacks = group === "callbacks";
  return (
    <CaseList
      kind="leads"
      path="/admin/leads"
      params={callbacks ? { group } : type ? { type } : { group }}
      extraFilters={
        callbacks
          ? undefined
          : (filter) => <FilterPills label="Type" value={type} onChange={filter(setType)} options={ENQUIRY_TYPES} />
      }
      searchPlaceholder="Name, phone, email or text"
      empty={callbacks ? "No callback requests here." : "No enquiries here."}
      summary={(l) => ({
        title: callbacks
          ? l.preferred_time
            ? `Best time: ${l.preferred_time}`
            : "Call back"
          : l.subject || LEAD_TYPES[l.type],
        subtitle: callbacks ? (l.package_slug ? `About ${l.package_slug}` : "General") : LEAD_TYPES[l.type],
      })}
      details={(l) => <LeadDetails lead={l} />}
    />
  );
}
