"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { ContentCard } from "@/components/content/ContentCard";
import { ContentModal } from "@/components/content/ContentModal";
import type { ContentRow, Kind } from "@/components/content/content";
import {
  Button,
  ConfirmModal,
  Loading,
  PageBar,
  Pager,
  Problem,
  SearchBox,
  Tabs,
} from "@/components/ui/kit";
import { api, useAction, useDebounced, useList } from "@/lib/api";

const TABS = [
  { value: "post", label: "Posts" },
  { value: "comment", label: "Comments" },
  { value: "review", label: "Reviews" },
] as const;

type Picked = { kind: Kind; row: ContentRow };

function ContentGrid({
  kind,
  group,
  search,
  onOpen,
  onRemove,
}: {
  kind: Kind;
  group: string;
  search: string;
  onOpen: (picked: Picked) => void;
  onRemove: (picked: Picked) => void;
}) {
  const list = useList<ContentRow>(
    `/admin/content/${kind}`,
    { searchTerm: search, group: kind === "post" ? group : "" },
    12,
  );
  if (list.error) return <Problem message={list.error} onRetry={list.reload} />;
  if (list.loading) return <Loading />;
  if (!list.rows.length) return <p className="py-8 text-center text-xs text-gray-500">No {kind}s found.</p>;
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
        {list.rows.map((row) => (
          <ContentCard
            key={row._id}
            kind={kind}
            row={row}
            onOpen={() => onOpen({ kind, row })}
            onRemove={() => onRemove({ kind, row })}
          />
        ))}
      </div>
      <Pager list={list} entity={`${kind}s`} />
    </>
  );
}

function Content() {
  const router = useRouter();
  const group = useSearchParams().get("group") ?? "";
  const [kind, setKind] = useState<Kind>("post");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<Picked | null>(null);
  const [removing, setRemoving] = useState<Picked | null>(null);
  const { busy, run } = useAction();
  const searchTerm = useDebounced(search);

  return (
    <div className="w-full space-y-4">
      <Tabs tabs={TABS} value={kind} onChange={setKind} />
      <PageBar>
        <SearchBox value={search} onChange={setSearch} placeholder={`Search ${kind}s...`} />
        {group && kind === "post" && (
          <Button onClick={() => router.replace("/content")}>
            One support group <X className="w-3 h-3" />
          </Button>
        )}
      </PageBar>
      <ContentGrid
        key={kind}
        kind={kind}
        group={group}
        search={searchTerm}
        onOpen={setOpen}
        onRemove={setRemoving}
      />
      {/* one dialog at a time: cancelling the question goes back to the item */}
      {open && !removing && (
        <ContentModal
          kind={open.kind}
          row={open.row}
          onClose={() => setOpen(null)}
          onRemove={(removedKind, row) => setRemoving({ kind: removedKind, row })}
        />
      )}
      {removing && (
        <ConfirmModal
          title={`Remove this ${removing.kind}`}
          text={`It is deleted for everyone${removing.kind === "post" ? ", with its comments and photos" : ""}. This can't be undone.`}
          reason="Reason (kept in the admin history)"
          submit="Remove"
          busy={busy}
          onClose={() => setRemoving(null)}
          onConfirm={async (reason) => {
            const { kind: removedKind, row } = removing;
            const done = await run(
              () => api.delete(`/admin/content/${removedKind}/${row._id}`, { reason }),
              "Removed",
            );
            if (done && open) {
              // a comment removed from its post leaves the post open
              setOpen(
                open.row._id === row._id
                  ? null
                  : {
                      ...open,
                      row: { ...open.row, commentCount: Math.max(0, (open.row.commentCount ?? 1) - 1) },
                    },
              );
            }
            return done;
          }}
        />
      )}
    </div>
  );
}

export default function ContentPage() {
  return (
    <Suspense>
      <Content />
    </Suspense>
  );
}
