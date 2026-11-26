"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import ArticleEditor from "@/components/admin/ArticleEditor";
import { ListState, useAdminData } from "@/components/admin/ui";

// /admin/articles/edit?id=… (a query string, not a [id] segment; see the package editor).
export default function Page() {
  return (
    <Suspense>
      <EditArticle />
    </Suspense>
  );
}

function EditArticle() {
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const { data, error, reload } = useAdminData(`/admin/articles/${encodeURIComponent(id)}`);
  return (
    <ListState data={data && { items: [data] }} error={error} reload={reload}>
      {data && (
        <>
          {params.get("created") && (
            <p className="mb-6 rounded-2xl bg-olive/15 px-5 py-3 text-sm text-olive">
              Created{data.status === "published" ? " and live." : " as a draft."}
            </p>
          )}
          <ArticleEditor key={data.id} article={data} />
        </>
      )}
    </ListState>
  );
}
