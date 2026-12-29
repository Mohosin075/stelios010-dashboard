"use client";

import React, { useState } from "react";
import { Badge, Button, Column, ConfirmModal, DataTable, FilterSelect, StatusBadge, Tabs } from "@/components/ui/kit";
import { api, useAction, useCount, useList } from "@/lib/api";
import { capitalize, formatDate } from "@/lib/format";
import type { Report } from "@/types/api";

const textOf = ({ target }: Report) =>
  target ? target.title || target.body || target.comment || target.name || "No text" : "Already removed";

const EFFECT: Record<Report["targetType"], string> = {
  post: "The post, its comments and its photos are deleted for everyone.",
  comment: "The comment is deleted for everyone.",
  review: "The review is deleted and the product's rating is updated.",
  user: "The account is removed: the member is signed out and can't sign in again. To block someone for a while, suspend them from the Users page.",
};

export default function ReportsPage() {
  const [status, setStatus] = useState<"pending" | "handled">("pending");
  const [targetType, setTargetType] = useState("");
  const [removing, setRemoving] = useState<Report | null>(null);
  const { busy, run } = useAction();
  const list = useList<Report>("/admin/report", { status, targetType });
  const tabs = [
    { value: "pending", label: "Open", count: useCount("/admin/report", { status: "pending" }) },
    { value: "handled", label: "Resolved", count: useCount("/admin/report", { status: "handled" }) },
  ] as const;
  const decide = (report: Report, action: "dismiss" | "remove", message: string) =>
    run(() => api.patch(`/admin/report/${report._id}`, { action }), message);

  const columns: Column<Report>[] = [
    {
      head: "Reported item",
      cell: (r) => (
        <div className="max-w-sm whitespace-normal">
          <p className="font-semibold text-white line-clamp-2 break-words">{textOf(r)}</p>
          {r.targetType !== "user" && r.owner && (
            <p className="text-[11px] text-gray-500">By {r.owner.name}</p>
          )}
        </div>
      ),
    },
    {
      head: "Type",
      cell: (r) => <Badge tone={r.targetType === "user" ? "gold" : "red"}>{capitalize(r.targetType)}</Badge>,
    },
    { head: "Reported by", cell: (r) => r.reporter?.name ?? "Deleted user" },
    {
      head: "Reason",
      cell: (r) => (
        <div className="max-w-xs whitespace-normal">
          {capitalize(r.reason)}
          {r.details && <p className="text-[11px] text-gray-500 line-clamp-2 break-words">{r.details}</p>}
        </div>
      ),
    },
    { head: "Date", cell: (r) => formatDate(r.createdAt), className: "text-gray-400" },
    {
      head: "Status",
      cell: (r) => <StatusBadge status={r.status} label={r.status === "pending" ? "Open" : undefined} />,
    },
    {
      head: "Review",
      cell: (r) =>
        r.status === "pending" ? (
          <div className="flex gap-2">
            <Button small disabled={busy} onClick={() => decide(r, "dismiss", "Report dismissed")}>
              Dismiss
            </Button>
            <Button small kind="danger" onClick={() => setRemoving(r)}>
              Remove
            </Button>
          </div>
        ) : (
          "—"
        ),
    },
  ];

  return (
    <div className="w-full space-y-4">
      <Tabs tabs={tabs} value={status} onChange={setStatus} />
      <FilterSelect
        label="Any Type"
        value={targetType}
        onChange={setTargetType}
        options={[
          ["post", "Posts"],
          ["comment", "Comments"],
          ["review", "Reviews"],
          ["user", "Users"],
        ]}
      />
      <DataTable list={list} columns={columns} entity="reports" />
      {removing && (
        <ConfirmModal
          title={`Remove this ${removing.targetType}`}
          text={`${EFFECT[removing.targetType]} This can't be undone.`}
          submit="Remove"
          busy={busy}
          onClose={() => setRemoving(null)}
          onConfirm={() => decide(removing, "remove", "Removed")}
        />
      )}
    </div>
  );
}
