"use client";

import { Plus, Star } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";

import { refreshPackagePages } from "@/app/admin/actions";
import { Badge, FilterPills, ListState, SearchBox, useAdminData } from "@/components/admin/ui";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/site";

const PACKAGE_STATUS = {
  active: { label: "Live", className: "bg-olive/15 text-olive" },
  draft: { label: "Draft", className: "bg-brass/15 text-espresso" },
  archived: { label: "Archived", className: "bg-espresso/10 text-ink-muted" },
};
const FILTERS = [
  ["", "All"],
  ["active", "Live"],
  ["draft", "Drafts"],
  ["archived", "Archived"],
];
const CATEGORY = { "umrah-hajj": "Umrah & Hajj", india: "India", international: "International" };

export default function AdminPackages() {
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const { data, error, stale, reload, setData } = useAdminData("/admin/packages", { status, q });
  const onSearch = useCallback((v) => setQ(v), []);
  const replace = (updated) => setData((list) => list.map((p) => (p.id === updated.id ? updated : p)));
  const removed = (id) => setData((list) => list.filter((p) => p.id !== id));

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <FilterPills label="Status" value={status} onChange={setStatus} options={FILTERS} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBox placeholder="Title, destination or slug" onSearch={onSearch} />
          <Button href="/admin/packages/new" size="md">
            <Plus size={16} /> New package
          </Button>
        </div>
      </div>
      <ListState data={data} error={error} reload={reload} empty="No packages here.">
        {data && (
          <ul
            className={`divide-y divide-espresso/8 overflow-hidden rounded-[1.5rem] bg-white ring-1 ring-espresso/8 transition-opacity ${stale ? "opacity-50" : ""}`}
          >
            {data.map((p) => (
              <PackageRow key={p.id} pkg={p} onChange={replace} onRemove={removed} />
            ))}
          </ul>
        )}
      </ListState>
    </div>
  );
}

function PackageRow({ pkg: p, onChange, onRemove }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const setStatus = async (status) => {
    setBusy(true);
    setError(null);
    try {
      onChange(await api(`/admin/packages/${p.id}/status`, { method: "PATCH", body: { status } }));
      await refreshPackagePages();
    } catch (e) {
      setError(e.message || "Could not update");
    } finally {
      setBusy(false);
    }
  };

  // Only packages nobody has booked can be deleted; the API answers 409 otherwise.
  const remove = async () => {
    if (
      !window.confirm(
        `Delete "${p.title}" for good? This cannot be undone. (Packages with bookings can only be archived.)`,
      )
    )
      return;
    setBusy(true);
    setError(null);
    try {
      await api(`/admin/packages/${p.id}`, { method: "DELETE" });
      await refreshPackagePages();
      onRemove(p.id);
    } catch (e) {
      setError(e.message || "Could not delete");
      setBusy(false);
    }
  };

  return (
    <li className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
      <div className="h-20 w-full shrink-0 overflow-hidden rounded-xl bg-sand sm:w-28">
        {/* eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail */}
        {p.images[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover" loading="lazy" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/admin/packages/edit?id=${p.id}`}
            className="text-xl font-medium leading-tight hover:text-terracotta"
          >
            {p.title}
          </Link>
          <Badge className={PACKAGE_STATUS[p.status].className}>{PACKAGE_STATUS[p.status].label}</Badge>
          {p.featured && (
            <Badge className="bg-terracotta/10 text-terracotta-deep">
              <Star size={11} className="-mt-0.5 mr-1 inline" />
              Featured
            </Badge>
          )}
        </div>
        <p className="mt-1 text-sm text-ink-muted">
          {CATEGORY[p.category]} · {p.destination} · {p.duration_days}D/{p.duration_nights}N ·{" "}
          <span className="lining-nums">{formatPrice(p.price)}</span> per adult
        </p>
        {error && <p className="mt-1 text-sm text-terracotta">{error}</p>}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Button href={`/admin/packages/edit?id=${p.id}`} size="sm" variant="outline">
          Edit
        </Button>
        {p.status === "active" && (
          <Button href={`/packages/${p.slug}`} size="sm" variant="ghost" target="_blank">
            View on site
          </Button>
        )}
        {p.status !== "active" && (
          <Button type="button" size="sm" disabled={busy} onClick={() => setStatus("active")}>
            Publish
          </Button>
        )}
        {p.status !== "archived" && (
          <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => setStatus("archived")}>
            Archive
          </Button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={remove}
          className="rounded-lg px-3 py-1.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
        >
          Delete
        </button>
      </div>
    </li>
  );
}
