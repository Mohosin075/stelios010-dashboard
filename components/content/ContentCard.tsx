"use client";
/* eslint-disable @next/next/no-img-element -- member uploads, served by our own /files route */

import React from "react";
import { Heart, MessageCircle, Play, Trash2 } from "lucide-react";
import { Badge, Person } from "@/components/ui/kit";
import { fileUrl, timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ContentRow, Kind, Media, personOf, textOf, whereOf } from "./content";

export function Thumb({ media, className }: { media: Media; className?: string }) {
  const url = fileUrl(media.path);
  if (media.type !== "video") {
    return <img src={url} alt="" loading="lazy" className={cn("object-cover", className)} />;
  }
  return (
    <span className={cn("relative block bg-black", className)}>
      {/* #t shows the first picture instead of a black box */}
      <video src={`${url}#t=0.1`} muted playsInline preload="metadata" className="w-full h-full object-cover" />
      <Play className="absolute inset-0 m-auto w-9 h-9 p-2 rounded-full bg-black/60 text-white fill-white" />
    </span>
  );
}

export function ContentCard({
  kind,
  row,
  onOpen,
  onRemove,
}: {
  kind: Kind;
  row: ContentRow;
  onOpen: () => void;
  onRemove: () => void;
}) {
  const who = personOf(row);
  const media = row.media ?? [];
  const parentPhoto = kind === "comment" ? row.post?.media?.[0] : undefined;
  return (
    <article className="relative flex flex-col bg-[#131418] border border-white/[0.06] rounded-2xl overflow-hidden hover:border-[#FFC800]/40 focus-within:border-[#FFC800]/40 transition-colors">
      {/* the whole card opens it; Remove sits above this button */}
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open ${kind} by ${who?.name ?? "a deleted user"}`}
        className="absolute inset-0 z-10 cursor-pointer rounded-2xl"
      />
      {media.length > 0 && (
        <div className="relative">
          <Thumb media={media[0]} className="w-full aspect-[4/3]" />
          {media.length > 1 && (
            <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/70 text-[11px] font-semibold text-white">
              1 / {media.length}
            </span>
          )}
        </div>
      )}
      <div className="flex-1 flex flex-col gap-3 p-4 text-xs">
        <Person name={who?.name} detail={timeAgo(row.createdAt)} image={who?.image} />
        {kind === "review" && <Badge tone="gold">{row.rating} / 5</Badge>}
        <div className="flex-1 break-words">
          {row.title && <p className="text-sm font-semibold text-white line-clamp-2 mb-1">{row.title}</p>}
          <p className={cn("text-gray-300 leading-relaxed", media.length ? "line-clamp-2" : "line-clamp-6")}>
            {textOf(row)}
          </p>
        </div>
        {kind === "comment" ? (
          <div className="flex items-center gap-2.5 p-2 rounded-lg bg-[#0D0E12]/80 border border-white/[0.06] text-gray-400">
            {parentPhoto && <Thumb media={parentPhoto} className="w-9 h-9 rounded-md shrink-0" />}
            <p className="line-clamp-2 break-words min-w-0">{whereOf(kind, row)}</p>
          </div>
        ) : (
          <p className="text-gray-500 truncate">{whereOf(kind, row)}</p>
        )}
        <div className="flex items-center gap-4 pt-3 border-t border-white/[0.06] text-gray-400">
          {kind === "post" && (
            <>
              <span className="flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5" aria-label="Likes" /> {row.likeCount ?? 0}
              </span>
              <span className="flex items-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5" aria-label="Comments" /> {row.commentCount ?? 0}
              </span>
            </>
          )}
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove this ${kind}`}
            className="relative z-20 ml-auto p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
