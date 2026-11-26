"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import PackageEditor from "@/components/admin/PackageEditor";
import { ListState, useAdminData } from "@/components/admin/ui";

// /admin/packages/edit?id=… (a query string, not a [id] segment: a dynamic
// segment cannot be prerendered for this client-only area under cacheComponents).
export default function Page() {
  return (
    <Suspense>
      <EditPackage />
    </Suspense>
  );
}

function EditPackage() {
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const created = params.get("created");
  const { data, error, reload } = useAdminData(`/admin/packages/${encodeURIComponent(id)}`);
  return (
    <ListState data={data && { items: [data] }} error={error} reload={reload}>
      {data && (
        <>
          {created && (
            <p className="mb-6 rounded-2xl bg-olive/15 px-5 py-3 text-sm text-olive">
              Package created
              {data.status === "active" ? " and live." : " as a draft. Set the status to Live when it is ready."}
            </p>
          )}
          {/* key: a fresh form per package, so its default values match */}
          <PackageEditor key={data.id} pkg={data} />
        </>
      )}
    </ListState>
  );
}
