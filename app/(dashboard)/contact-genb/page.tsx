"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Paperclip } from "lucide-react";
import { Badge, Column, DataTable, SearchBox, StatusBadge, Tabs } from "@/components/ui/kit";
import { useCount, useDebounced, useList } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { ContactMessage } from "@/types/api";

const PATH = "/admin/contact";
// a tab filters by status or by type
const FILTERS = {
  all: {},
  unread: { status: "unread" },
  bug: { type: "bug" },
  suggestion: { type: "suggestion" },
  idea: { type: "idea" },
  resolved: { status: "resolved" },
} as const;
type Tab = keyof typeof FILTERS;

const COLUMNS: Column<ContactMessage>[] = [
  {
    head: "Sender",
    cell: (m) => (
      <Link href={`/contact-genb/${m._id}`} className="font-semibold text-white hover:text-[#FFC800]">
        {m.user?.name ?? "Deleted user"}
      </Link>
    ),
  },
  { head: "Email", cell: (m) => m.user?.email ?? "—", className: "text-gray-400" },
  {
    head: "Type",
    cell: (m) =>
      m.type === "bug" ? (
        <Badge tone="red">Bug</Badge>
      ) : m.type === "idea" ? (
        <Badge tone="gold">Idea</Badge>
      ) : (
        <Badge tone="blue">Suggestion</Badge>
      ),
  },
  {
    head: "Message preview",
    cell: (m) => (
      <Link href={`/contact-genb/${m._id}`} className="block truncate max-w-xs hover:text-white">
        {m.message}
      </Link>
    ),
  },
  {
    head: "Attachment",
    cell: (m) => (m.attachmentCount ? <Paperclip className="w-3.5 h-3.5" aria-label="Has attachments" /> : "—"),
  },
  { head: "Date", cell: (m) => formatDate(m.createdAt), className: "text-gray-400" },
  { head: "Status", cell: (m) => <StatusBadge status={m.status} /> },
];

function Messages() {
  const first = useSearchParams().get("tab") === "unread" ? "unread" : "all";
  const [tab, setTab] = useState<Tab>(first);
  const [search, setSearch] = useState("");
  const list = useList<ContactMessage>(PATH, { ...FILTERS[tab], searchTerm: useDebounced(search) });
  const tabs = [
    { value: "all", label: "All", count: useCount(PATH) },
    { value: "unread", label: "Unread", count: useCount(PATH, FILTERS.unread) },
    { value: "bug", label: "Bugs" },
    { value: "suggestion", label: "Suggestions" },
    { value: "idea", label: "Ideas" },
    { value: "resolved", label: "Resolved" },
  ] as const;
  return (
    <div className="w-full space-y-4">
      <Tabs tabs={tabs} value={tab} onChange={setTab} />
      <SearchBox value={search} onChange={setSearch} placeholder="Search messages..." />
      <DataTable list={list} columns={COLUMNS} entity="messages" />
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense>
      <Messages />
    </Suspense>
  );
}
