"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import {
  Button,
  Column,
  ConfirmModal,
  DataTable,
  Field,
  FormModal,
  StatusBadge,
  Tabs,
  toInstant,
  ViewLink,
} from "@/components/ui/kit";
import { api, useAction, useList } from "@/lib/api";
import { AUDIENCES, formatDate, formatDateTime } from "@/lib/format";
import type { Poll } from "@/types/api";

const TABS = [
  { value: "active", label: "Active" },
  { value: "scheduled", label: "Scheduled" },
  { value: "closed", label: "Completed" },
] as const;
const MAX_OPTIONS = 6;

function PollFormModal({ onClose }: { onClose: () => void }) {
  const { busy, run } = useAction();
  const [options, setOptions] = useState(["", ""]);
  const set = (index: number, value: string) =>
    setOptions((list) => list.map((old, i) => (i === index ? value : old)));
  return (
    <FormModal
      title="New Poll"
      submit="Create Poll"
      busy={busy}
      onClose={onClose}
      onSubmit={({ question, audience, startAt, endAt }) =>
        run(
          () =>
            api.post("/admin/poll", {
              question,
              audience,
              options: options.map((o) => o.trim()),
              startAt: toInstant(startAt),
              endAt: toInstant(endAt),
            }),
          "Poll created",
        )
      }
    >
      <Field label="Question" name="question" required maxLength={300} />
      <div className="space-y-2">
        {options.map((option, i) => (
          <div key={i} className="flex items-end gap-2">
            <div className="flex-1">
              <Field label={`Option ${i + 1}`} required maxLength={100} value={option} onValue={(v) => set(i, v)} />
            </div>
            {options.length > 2 && (
              <Button
                aria-label={`Remove option ${i + 1}`}
                className="px-2.5 py-2.5"
                onClick={() => setOptions((list) => list.filter((_, at) => at !== i))}
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        ))}
        {options.length < MAX_OPTIONS && (
          <Button small onClick={() => setOptions((list) => [...list, ""])}>
            Add option
          </Button>
        )}
      </div>
      <Field label="Audience" name="audience" options={Object.entries(AUDIENCES)} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label="Starts" name="startAt" type="datetime-local" hint="Empty: right away" />
        <Field label="Ends" name="endAt" type="datetime-local" hint="Empty: until you end it" />
      </div>
    </FormModal>
  );
}

export default function PollsPage() {
  const [status, setStatus] = useState<Poll["status"]>("active");
  const [creating, setCreating] = useState(false);
  const [ending, setEnding] = useState<Poll | null>(null);
  const { busy, run } = useAction();
  const list = useList<Poll>("/admin/poll", { status });

  const columns: Column<Poll>[] = [
    { head: "Poll question", cell: (p) => <p className="font-semibold text-white truncate max-w-80">{p.question}</p> },
    { head: "Audience", cell: (p) => AUDIENCES[p.audience ?? "all"] },
    { head: "Responses", cell: (p) => p.totalVotes, className: "text-[#FFC800] font-bold" },
    {
      head: status === "scheduled" ? "Starts" : "Created",
      cell: (p) => (status === "scheduled" ? formatDateTime(p.startAt) : formatDate(p.createdAt)),
      className: "text-gray-400",
    },
    { head: "End date", cell: (p) => (p.endAt ? formatDateTime(p.endAt) : "Open"), className: "text-gray-400" },
    { head: "Status", cell: (p) => <StatusBadge status={p.status} /> },
    {
      head: "Actions",
      cell: (p) => (
        <div className="flex items-center gap-3">
          <ViewLink href={`/polls/${p._id}`}>Results</ViewLink>
          {p.status === "closed" ? (
            <Button
              small
              disabled={busy}
              onClick={() => run(() => api.patch(`/admin/poll/${p._id}`, { status: "active" }), "Poll reopened")}
            >
              Reopen
            </Button>
          ) : (
            <Button small kind="danger" onClick={() => setEnding(p)}>
              End Poll
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs tabs={TABS} value={status} onChange={setStatus} />
        <Button kind="primary" onClick={() => setCreating(true)}>
          New Poll
        </Button>
      </div>
      <DataTable list={list} columns={columns} entity="polls" />
      {creating && <PollFormModal onClose={() => setCreating(false)} />}
      {ending && (
        <ConfirmModal
          title="End Poll"
          text={`Members can no longer vote on "${ending.question}". You can reopen it later.`}
          submit="End Poll"
          busy={busy}
          onClose={() => setEnding(null)}
          onConfirm={() => run(() => api.patch(`/admin/poll/${ending._id}`, { status: "closed" }), "Poll ended")}
        />
      )}
    </div>
  );
}
