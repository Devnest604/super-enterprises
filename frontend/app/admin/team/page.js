"use client";

import { useCallback, useState } from "react";

import { Badge, FilterPills, ListState, Pager, SearchBox, useAdminData } from "@/components/admin/ui";
import { useAuth } from "@/components/auth/AuthProvider";
import { api } from "@/lib/api";
import { longDate } from "@/lib/bookings";

const ROLES = [
  ["user", "Customer"],
  ["staff", "Employee"],
  ["admin", "Admin"],
];
const FILTERS = [
  ["", "Everyone"],
  ["staff", "Employees"],
  ["admin", "Admins"],
  ["user", "Customers"],
];

/**
 * Website accounts and the team. To add an employee: they sign up on the website
 * and confirm their email, then an admin sets their role here.
 */
export default function Team() {
  const { user: me } = useAuth();
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState(null);
  const { data, error: loadError, stale, reload, setData } = useAdminData("/admin/users", { q, role, page });
  const onSearch = useCallback((v) => {
    setQ(v);
    setPage(1);
  }, []);

  const changeRole = async (u, next) => {
    const label = ROLES.find(([r]) => r === next)[1];
    if (!window.confirm(`Make ${u.name} ${next === "user" ? "a customer only" : `an ${label.toLowerCase()}`}?`)) return;
    setError(null);
    try {
      const saved = await api(`/admin/users/${u.id}/role`, { method: "PATCH", body: { role: next } });
      setData((d) => ({ ...d, items: d.items.map((x) => (x.id === u.id ? { ...x, role: saved.role } : x)) }));
    } catch (e) {
      setError(e.message || "Could not change the role.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
        To add an employee: ask them to create an account on the website and confirm their email. Then find them here
        and set their role to <strong>Employee</strong>. Employees see enquiries, callbacks, bookings and follow-ups,
        but not website content, analytics or this page.
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterPills label="Role" value={role} onChange={(v) => (setRole(v), setPage(1))} options={FILTERS} />
        <SearchBox placeholder="Name, email or phone" onSearch={onSearch} />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <ListState
        data={data}
        error={loadError}
        reload={reload}
        empty={q ? "No accounts match your search." : "No accounts here."}
      >
        {data && (
          <div className={stale ? "opacity-60" : ""}>
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full min-w-[44rem] text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Name</th>
                    <th className="px-4 py-2.5 font-semibold">Contact</th>
                    <th className="px-4 py-2.5 font-semibold">Joined</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Bookings</th>
                    <th className="px-4 py-2.5 font-semibold">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.items.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-2.5">
                        <span className="font-semibold text-slate-900">{u.name}</span>
                        {!u.is_verified && (
                          <Badge className="ml-2 bg-amber-100 text-amber-800">Email not confirmed</Badge>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        <a href={`mailto:${u.email}`} className="block text-slate-800 hover:text-blue-700">
                          {u.email}
                        </a>
                        <a href={`tel:${u.phone}`} className="text-slate-500 hover:text-blue-700">
                          {u.phone}
                        </a>
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">{longDate(u.created_at)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{u.bookings}</td>
                      <td className="px-4 py-2.5">
                        {u.id === me?.id ? (
                          <span className="text-slate-500">Admin (you)</span>
                        ) : (
                          <select
                            value={u.role}
                            onChange={(e) => changeRole(u, e.target.value)}
                            aria-label={`Role for ${u.name}`}
                            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm focus:border-blue-600 focus:outline-none"
                          >
                            {ROLES.map(([r, label]) => (
                              <option key={r} value={r}>
                                {label}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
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
