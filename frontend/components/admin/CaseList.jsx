"use client";

import { ChevronDown } from "lucide-react";
import { useCallback, useState } from "react";

import CasePanel, { CaseBadge, DueLabel } from "./CasePanel";
import { dateTime, FilterPills, ListState, Pager, SearchBox, useAdminData } from "./ui";

const CASE_FILTERS = [
  ["open", "Open"],
  ["pending", "Pending"],
  ["in_progress", "In progress"],
  ["closed", "Closed"],
  ["", "All"],
];
const OWNER_FILTERS = [
  ["", "Everyone"],
  ["me", "Mine"],
  ["unassigned", "Not taken"],
];

/**
 * A filterable list of cases (enquiries, callbacks or booking requests). Each
 * row opens to show `details(item, replace)` and the follow-up panel.
 */
export default function CaseList({
  kind,
  path,
  params = {},
  extraFilters,
  summary,
  details,
  empty,
  searchPlaceholder,
}) {
  const [caseStatus, setCaseStatus] = useState("open");
  const [assigned, setAssigned] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const { data, error, stale, reload, setData } = useAdminData(path, {
    ...params,
    case: caseStatus,
    assigned,
    q,
    page,
  });
  const onSearch = useCallback((v) => {
    setQ(v);
    setPage(1);
  }, []);
  const replace = (updated) =>
    setData((d) => ({ ...d, items: d.items.map((x) => (x.id === updated.id ? updated : x)) }));
  const filter = (set) => (v) => {
    set(v);
    setPage(1);
  };

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap gap-3">
          <FilterPills label="Status" value={caseStatus} onChange={filter(setCaseStatus)} options={CASE_FILTERS} />
          <FilterPills label="Handled by" value={assigned} onChange={filter(setAssigned)} options={OWNER_FILTERS} />
          {extraFilters?.(filter)}
        </div>
        <SearchBox placeholder={searchPlaceholder} onSearch={onSearch} />
      </div>

      <ListState data={data} error={error} reload={reload} empty={empty}>
        {data && (
          <div className={`overflow-hidden rounded-xl border border-slate-200 bg-white ${stale ? "opacity-60" : ""}`}>
            <ul className="divide-y divide-slate-200">
              {data.items.map((item) => {
                const isOpen = open === item.id;
                const s = summary(item);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : item.id)}
                      aria-expanded={isOpen}
                      className={`grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-3 text-left hover:bg-slate-50 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1.5fr)_9rem_8rem_auto] ${isOpen ? "bg-slate-50" : ""}`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-slate-900">{item.name}</span>
                        <span className="block text-sm text-slate-600">{item.phone}</span>
                      </span>
                      <span className="col-span-2 min-w-0 sm:col-span-1">
                        <span className="block truncate text-sm font-medium text-slate-800">{s.title}</span>
                        <span className="block truncate text-xs text-slate-500">{s.subtitle}</span>
                      </span>
                      <span className="text-xs text-slate-500">
                        {dateTime(item.created_at)}
                        <span className="block">
                          <DueLabel due={item.follow?.status !== "closed" ? item.follow?.due_at : null} />
                        </span>
                      </span>
                      <span className="truncate text-sm text-slate-700">
                        {item.follow?.assigned_name ?? <span className="text-slate-400">Not taken</span>}
                      </span>
                      <span className="flex items-center gap-2 justify-self-end">
                        {s.badge}
                        <CaseBadge follow={item.follow} />
                        <ChevronDown
                          size={16}
                          className={`text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
                        />
                      </span>
                    </button>
                    {isOpen && (
                      <div className="space-y-4 border-t border-slate-100 bg-white px-4 pb-5 pt-4">
                        {details(item, replace)}
                        <CasePanel kind={kind} item={item} onChange={replace} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </ListState>
      {data && <Pager page={data.page} pageSize={data.page_size} total={data.total} onPage={setPage} />}
    </div>
  );
}
