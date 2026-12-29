"use client";

import React, { useState } from "react";
import {
  Button,
  Column,
  ConfirmModal,
  DataTable,
  Field,
  FormModal,
  StatusBadge,
  toInstant,
} from "@/components/ui/kit";
import { api, useAction, useList } from "@/lib/api";
import { AUDIENCES, formatDateTime } from "@/lib/format";
import type { Broadcast } from "@/types/api";

function SendModal({ onClose }: { onClose: () => void }) {
  const { busy, run } = useAction();
  return (
    <FormModal
      title="New Notification"
      submit="Send"
      busy={busy}
      onClose={onClose}
      onSubmit={({ sendAt, ...values }) =>
        run(
          () => api.post("/admin/broadcast", { ...values, sendAt: toInstant(sendAt) }),
          sendAt ? "Notification scheduled" : "Notification is being sent",
        )
      }
    >
      <Field label="Title" name="title" required minLength={3} maxLength={100} />
      <Field label="Message" name="body" required rows={4} minLength={3} maxLength={500} />
      <Field label="Audience" name="audience" options={Object.entries(AUDIENCES)} />
      <Field
        label="Send At"
        name="sendAt"
        type="datetime-local"
        hint="Empty: right now, and it can't be taken back. Members who turned updates off don't get it."
      />
    </FormModal>
  );
}

export default function NotificationsPage() {
  const list = useList<Broadcast>("/admin/broadcast");
  const [creating, setCreating] = useState(false);
  const [cancelling, setCancelling] = useState<Broadcast | null>(null);
  const { busy, run } = useAction();
  const columns: Column<Broadcast>[] = [
    {
      head: "Title",
      cell: (n) => (
        <div className="max-w-md">
          <p className="font-semibold text-white truncate">{n.title}</p>
          <p className="text-[11px] text-gray-500 truncate mt-0.5">{n.body}</p>
        </div>
      ),
    },
    { head: "Audience", cell: (n) => AUDIENCES[n.audience] },
    { head: "Date", cell: (n) => formatDateTime(n.sendAt), className: "text-gray-400" },
    {
      head: "Received by",
      cell: (n) => (n.status === "scheduled" ? "—" : n.recipientCount.toLocaleString()),
    },
    { head: "Status", cell: (n) => <StatusBadge status={n.status} /> },
    {
      head: "Actions",
      cell: (n) =>
        n.status === "scheduled" ? (
          <Button small kind="danger" onClick={() => setCancelling(n)}>
            Cancel
          </Button>
        ) : (
          "—"
        ),
    },
  ];
  return (
    <div className="w-full space-y-4">
      <div className="flex justify-end gap-3">
        <Button onClick={list.reload}>Refresh</Button>
        <Button kind="primary" onClick={() => setCreating(true)}>
          New Notification
        </Button>
      </div>
      <DataTable list={list} columns={columns} entity="notifications" />
      {creating && <SendModal onClose={() => setCreating(false)} />}
      {cancelling && (
        <ConfirmModal
          title="Cancel Notification"
          text={`"${cancelling.title}" will not be sent and is removed from this list.`}
          submit="Cancel Notification"
          busy={busy}
          onClose={() => setCancelling(null)}
          onConfirm={() => run(() => api.delete(`/admin/broadcast/${cancelling._id}`), "Notification cancelled")}
        />
      )}
    </div>
  );
}
