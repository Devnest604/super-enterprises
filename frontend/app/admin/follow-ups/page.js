"use client";

import { useState } from "react";

import CaseRows from "@/components/admin/CaseRows";
import { FilterPills, ListState, Panel, useAdminData } from "@/components/admin/ui";

/** Every open case with a "call back on" time, overdue first. */
export default function FollowUps() {
  const [scope, setScope] = useState("mine");
  const { data, error, reload } = useAdminData("/admin/follow-ups", { scope });
  const now = new Date();
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const groups = data
    ? [
        ["Overdue", data.filter((r) => new Date(r.due_at) < now)],
        ["Later today", data.filter((r) => new Date(r.due_at) >= now && new Date(r.due_at) < endOfToday)],
        ["Coming up", data.filter((r) => new Date(r.due_at) >= endOfToday)],
      ]
    : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Set a call-back time when you add a note to a case; it appears here until the case is closed.
        </p>
        <FilterPills
          label="Show"
          value={scope}
          onChange={setScope}
          options={[
            ["mine", "Mine"],
            ["all", "Everyone"],
          ]}
        />
      </div>
      <ListState data={data} error={error} reload={reload} empty="No call-backs scheduled.">
        {data &&
          groups.map(([title, rows]) => (
            <Panel key={title} title={`${title} (${rows.length})`}>
              <CaseRows rows={rows} due empty="Nothing here." />
            </Panel>
          ))}
      </ListState>
    </div>
  );
}
