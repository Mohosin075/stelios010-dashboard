"use client";
/* eslint-disable @next/next/no-img-element -- member uploads, served by our own /files route */

import React, { useState } from "react";
import { Trash2 } from "lucide-react";
import { Badge, Button, Loading, Modal, Pager, Person, Problem } from "@/components/ui/kit";
import { useList } from "@/lib/api";
import { capitalize, fileUrl, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ContentRow, Kind, Media, personOf, textOf, whereOf } from "./content";
import { Thumb } from "./ContentCard";

function Gallery({ media }: { media: Media[] }) {
  const [at, setAt] = useState(0);
  const url = fileUrl(media[at].path);
  return (
    <div className="space-y-2">
      {media[at].type === "video" ? (
        <video key={url} src={url} controls playsInline className="w-full max-h-[55vh] bg-black rounded-xl" />
      ) : (
        <a href={url} target="_blank" rel="noopener noreferrer" title="Open full size">
          <img src={url} alt={`Photo ${at + 1}`} className="w-full max-h-[55vh] object-contain bg-black rounded-xl" />
        </a>
      )}
      {media.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {media.map((item, i) => (
            <button
              key={item.path}
              type="button"
              onClick={() => setAt(i)}
              aria-label={`Show ${item.type === "video" ? "video" : "photo"} ${i + 1}`}
              aria-current={i === at}
              className={cn(
                "shrink-0 rounded-lg overflow-hidden border-2 cursor-pointer",
                i === at ? "border-[#FFC800]" : "border-transparent opacity-60 hover:opacity-100",
              )}
            >
              <Thumb media={item} className="w-16 h-16" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function PostComments({ postId, onRemove }: { postId: string; onRemove: (row: ContentRow) => void }) {
  const list = useList<ContentRow>("/admin/content/comment", { post: postId });
  if (list.error) return <Problem message={list.error} onRetry={list.reload} />;
  if (list.loading) return <Loading />;
  if (!list.rows.length) return <p className="text-xs text-gray-500">No comments yet.</p>;
  return (
    <div className="space-y-3">
      {list.rows.map((row) => (
        <div key={row._id} className="flex items-start gap-3 p-3 rounded-xl bg-[#0D0E12]/80 border border-white/[0.06]">
          <div className="flex-1 min-w-0 space-y-2">
            <Person name={row.author?.name} detail={formatDateTime(row.createdAt)} image={row.author?.image} />
            <p className="text-xs text-gray-300 whitespace-pre-wrap break-words">{row.body}</p>
          </div>
          <button
            type="button"
            onClick={() => onRemove(row)}
            aria-label="Remove this comment"
            className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
      {(list.pagination?.totalPage ?? 1) > 1 && <Pager list={list} entity="comments" />}
    </div>
  );
}

export function ContentModal({
  kind,
  row,
  onClose,
  onRemove,
}: {
  kind: Kind;
  row: ContentRow;
  onClose: () => void;
  onRemove: (kind: Kind, row: ContentRow) => void;
}) {
  const who = personOf(row);
  const media = (kind === "comment" ? row.post?.media : row.media) ?? [];
  return (
    <Modal title={capitalize(kind)} wide onClose={onClose}>
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-3">
          <Person name={who?.name} detail={who?.email} image={who?.image} />
          <p className="text-xs text-gray-500 whitespace-nowrap">{formatDateTime(row.createdAt)}</p>
        </div>
        {kind === "review" && (
          <div className="flex flex-wrap gap-2">
            <Badge tone="gold">{row.rating} / 5</Badge>
            {row.tags?.map((tag) => (
              <Badge key={tag} tone="gray">
                {tag}
              </Badge>
            ))}
          </div>
        )}
        <div className="space-y-2 break-words">
          {row.title && <h4 className="text-base font-semibold text-white">{row.title}</h4>}
          <p className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">{textOf(row)}</p>
          {kind !== "comment" && <p className="text-xs text-gray-500">{whereOf(kind, row)}</p>}
        </div>
        {kind === "comment" && (
          <div className="space-y-1.5 p-4 rounded-xl bg-[#0D0E12]/80 border border-white/[0.06] break-words">
            <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">On this post</p>
            {row.post?.title && <p className="text-sm font-semibold text-white">{row.post.title}</p>}
            <p className="text-xs text-gray-300 whitespace-pre-wrap">
              {row.post ? row.post.body : "The post was removed."}
            </p>
          </div>
        )}
        {media.length > 0 && <Gallery media={media} />}
        <div className="flex justify-end">
          <Button kind="danger" onClick={() => onRemove(kind, row)}>
            Remove this {kind}
          </Button>
        </div>
        {kind === "post" && (
          <section className="space-y-3 pt-5 border-t border-white/[0.06]">
            <h4 className="text-sm font-semibold text-white">Comments ({row.commentCount ?? 0})</h4>
            <PostComments postId={row._id} onRemove={(comment) => onRemove("comment", comment)} />
          </section>
        )}
      </div>
    </Modal>
  );
}
