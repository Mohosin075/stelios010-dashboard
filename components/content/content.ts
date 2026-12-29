import type { Person } from "@/types/api";

export type Kind = "post" | "comment" | "review";
export type Media = { type: string; path: string };

export type ContentRow = {
  _id: string;
  author?: Person | null;
  user?: Person | null;
  title?: string;
  body?: string;
  comment?: string;
  rating?: number;
  tags?: string[];
  media?: Media[];
  likeCount?: number;
  commentCount?: number;
  group?: { title: string } | null;
  product?: { name: string } | null;
  post?: { _id: string; title?: string; body?: string; media?: Media[] } | null;
  createdAt: string;
};

export const personOf = (row: ContentRow) => row.author ?? row.user;
export const textOf = (row: ContentRow) => row.body ?? row.comment;

export const whereOf = (kind: Kind, row: ContentRow) => {
  if (kind === "review") return row.product?.name ?? "Removed product";
  if (kind === "comment") return `On: ${row.post?.title || row.post?.body || "a post with no text"}`;
  return row.group?.title ?? "Home feed";
};
