"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { refreshPackagePages } from "@/app/admin/actions";
import { Badge, dateTime, FilterPills, ListState, Pager, useAdminData } from "@/components/admin/ui";
import { monthYear } from "@/components/package/Reviews";
import Button from "@/components/ui/Button";
import Stars from "@/components/ui/Stars";
import { api } from "@/lib/api";

const FILTERS = [
  ["pending", "To check"],
  ["approved", "Published"],
  ["hidden", "Hidden"],
  ["", "All"],
];
const STATUS = {
  pending: { label: "To check", className: "bg-brass/15 text-espresso" },
  approved: { label: "Published", className: "bg-olive/15 text-olive" },
  hidden: { label: "Hidden", className: "bg-espresso/10 text-ink-muted" },
};

export default function Page() {
  return (
    <Suspense>
      <AdminReviews />
    </Suspense>
  );
}

function AdminReviews() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const status = params.get("status") ?? "pending";
  const [page, setPage] = useState(1);
  const { data, error, stale, reload, setData } = useAdminData("/admin/reviews", { status, page });

  const setStatus = (v) => {
    setPage(1);
    router.replace(`${pathname}?status=${v}`, { scroll: false });
  };
  const replace = (updated) =>
    setData((d) => ({ ...d, items: d.items.map((r) => (r.id === updated.id ? updated : r)) }));

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <FilterPills label="Status" value={status} onChange={setStatus} options={FILTERS} />
        <p className="text-sm text-ink-muted lg:max-w-md lg:text-right">
          Published reviews appear on the package page and set its rating. Featured ones also appear on the home page.
        </p>
      </div>
      <ListState data={data} error={error} reload={reload} empty="No reviews here.">
        {data && (
          <div className={`space-y-4 transition-opacity ${stale ? "opacity-50" : ""}`}>
            {data.items.map((r) => (
              <ReviewRow key={r.id} review={r} onChange={replace} />
            ))}
            <Pager page={data.page} pageSize={data.page_size} total={data.total} onPage={setPage} />
          </div>
        )}
      </ListState>
    </div>
  );
}

function ReviewRow({ review: r, onChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const update = async (body) => {
    setBusy(true);
    setError(null);
    try {
      onChange(await api(`/admin/reviews/${r.id}`, { method: "PATCH", body }));
      await refreshPackagePages();
    } catch (e) {
      setError(e.message || "Could not update");
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="rounded-[1.5rem] bg-white p-5 ring-1 ring-espresso/8 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-ink-muted">
            {r.author_name} · travelled {monthYear(r.travelled_on)} · sent {dateTime(r.created_at)}
          </p>
          <Link
            href={`/packages/${r.package_slug}`}
            target="_blank"
            className="mt-1 block text-xl leading-tight hover:text-terracotta"
          >
            {r.package_title}
          </Link>
        </div>
        <div className="flex gap-2">
          {r.featured && <Badge className="bg-terracotta/10 text-terracotta-deep">On home page</Badge>}
          <Badge className={STATUS[r.status].className}>{STATUS[r.status].label}</Badge>
        </div>
      </div>
      <Stars value={r.rating} className="mt-3" />
      {r.title && <p className="mt-2 font-serif text-2xl leading-snug">{r.title}</p>}
      <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-muted">{r.comment}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-espresso/10 pt-4">
        {r.status !== "approved" && (
          <Button type="button" size="sm" disabled={busy} onClick={() => update({ status: "approved" })}>
            Publish
          </Button>
        )}
        {r.status !== "hidden" && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => update({ status: "hidden" })}
          >
            Hide
          </Button>
        )}
        {r.status === "approved" && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={busy}
            onClick={() => update({ featured: !r.featured })}
          >
            {r.featured ? "Remove from home page" : "Feature on home page"}
          </Button>
        )}
        {error && <span className="text-sm text-terracotta">{error}</span>}
      </div>
    </article>
  );
}
