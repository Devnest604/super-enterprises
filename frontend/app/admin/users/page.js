"use client";

import { useCallback, useState } from "react";

import { Badge, ListState, Pager, SearchBox, useAdminData } from "@/components/admin/ui";
import { longDate } from "@/lib/bookings";

export default function AdminUsers() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, stale, reload } = useAdminData("/admin/users", { q, page });
  const onSearch = useCallback((v) => {
    setQ(v);
    setPage(1);
  }, []);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-muted">Accounts are created by customers on the website. Admin access is given with <code>scripts/make_admin.py</code>.</p>
        <SearchBox placeholder="Name, email or phone" onSearch={onSearch} />
      </div>
      <ListState data={data} error={error} reload={reload} empty={q ? "No accounts match your search." : "No accounts yet."}>
        {data && (
          <div className={`transition-opacity ${stale ? "opacity-50" : ""}`}>
            <div className="overflow-x-auto rounded-[1.5rem] bg-white ring-1 ring-espresso/8">
              <table className="w-full min-w-[40rem] text-left text-sm">
                <thead className="border-b border-espresso/10 text-xs uppercase tracking-[0.14em] text-ink-muted">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Name</th>
                    <th className="px-5 py-4 font-semibold">Contact</th>
                    <th className="px-5 py-4 font-semibold">Joined</th>
                    <th className="px-5 py-4 text-right font-semibold">Bookings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-espresso/8">
                  {data.items.map((u) => (
                    <tr key={u.id}>
                      <td className="px-5 py-4">
                        <span className="font-medium">{u.name}</span>
                        <span className="ml-2 inline-flex gap-1 align-middle">
                          {u.role === "admin" && <Badge className="bg-espresso text-cream">Admin</Badge>}
                          {!u.is_verified && <Badge className="bg-brass/15 text-espresso">Email not confirmed</Badge>}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <a href={`mailto:${u.email}`} className="block hover:text-terracotta">
                          {u.email}
                        </a>
                        <a href={`tel:${u.phone}`} className="text-ink-muted hover:text-terracotta">
                          {u.phone}
                        </a>
                      </td>
                      <td className="px-5 py-4 text-ink-muted">{longDate(u.created_at)}</td>
                      <td className="px-5 py-4 text-right lining-nums">{u.bookings}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager page={data.page} pageSize={data.page_size} total={data.total} onPage={setPage} />
          </div>
        )}
      </ListState>
    </div>
  );
}
