"use client";

import { ExternalLink, Plus } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";

import { Badge, FilterPills, ListState, SearchBox, useAdminData } from "@/components/admin/ui";
import { articleDate } from "@/components/guides/ArticleCard";
import Button from "@/components/ui/Button";

const FILTERS = [
  ["", "All"],
  ["guide", "Guides"],
  ["news", "News"],
];

export default function AdminArticles() {
  const [kind, setKind] = useState("");
  const [q, setQ] = useState("");
  const { data, error, stale, reload } = useAdminData("/admin/articles", { kind, q });
  const onSearch = useCallback((v) => setQ(v), []);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <FilterPills label="Type" value={kind} onChange={setKind} options={FILTERS} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBox placeholder="Title, place or slug" onSearch={onSearch} />
          <Button href="/admin/articles/new" size="md">
            <Plus size={16} /> New guide or news
          </Button>
        </div>
      </div>
      <p className="mb-6 text-sm text-ink-muted">
        Published items appear in the &ldquo;Travel guides &amp; news&rdquo; box on the home page (newest first) and on
        /guides.
      </p>
      <ListState
        data={data}
        error={error}
        reload={reload}
        empty="Nothing here yet. Write the first guide or news update."
      >
        {data && (
          <ul
            className={`divide-y divide-espresso/8 rounded-[2rem] bg-white ring-1 ring-espresso/8 transition-opacity ${stale ? "opacity-50" : ""}`}
          >
            {data.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/admin/articles/edit?id=${a.id}`}
                  className="flex flex-wrap items-center gap-x-4 gap-y-2 px-6 py-4 transition hover:bg-sand/30"
                >
                  <Badge
                    className={a.kind === "news" ? "bg-terracotta/10 text-terracotta-deep" : "bg-olive/15 text-olive"}
                  >
                    {a.kind === "news" ? "News" : "Guide"}
                  </Badge>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{a.title}</span>
                    <span className="block text-sm text-ink-muted">
                      {[a.place, articleDate(a.published_on)].filter(Boolean).join(" · ")}
                      {!a.body.length && a.source_url && (
                        <span className="ml-2 inline-flex items-center gap-1">
                          · links to {a.source_name} <ExternalLink size={12} />
                        </span>
                      )}
                    </span>
                  </span>
                  <Badge className={a.status === "published" ? "bg-olive/15 text-olive" : "bg-brass/15 text-espresso"}>
                    {a.status === "published" ? "Published" : "Draft"}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </ListState>
    </div>
  );
}
