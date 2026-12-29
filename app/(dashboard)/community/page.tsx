"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Button,
  buttonClass,
  Card,
  Field,
  FilterSelect,
  FormModal,
  Loading,
  PageBar,
  Pager,
  Problem,
  StatusBadge,
  Tabs,
  TypeBadge,
} from "@/components/ui/kit";
import { api, List, useAction, useCount, useList } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { Meetup, SupportGroup } from "@/types/api";

// loading, error and empty states of a list that is not a table
function Rows<T>({ list, entity, children }: { list: List<T>; entity: string; children: React.ReactNode }) {
  if (list.error) return <Problem message={list.error} onRetry={list.reload} />;
  if (list.loading) return <Loading />;
  if (!list.rows.length) return <p className="py-8 text-center text-xs text-gray-500">No {entity} found.</p>;
  return (
    <>
      {children}
      <Pager list={list} entity={entity} />
    </>
  );
}

function GroupFormModal({ group, onClose }: { group?: SupportGroup; onClose: () => void }) {
  const { busy, run } = useAction();
  return (
    <FormModal
      title={group ? "Edit Support Group" : "New Support Group"}
      submit={group ? "Save Changes" : "Create Group"}
      busy={busy}
      onClose={onClose}
      onSubmit={(values) =>
        run(
          () =>
            group
              ? api.patch(`/admin/support-group/${group._id}`, values)
              : api.post("/admin/support-group", values),
          group ? "Group updated" : "Group created",
        )
      }
    >
      <Field label="Title" name="title" required maxLength={100} defaultValue={group?.title} />
      <Field label="Description" name="description" required rows={3} maxLength={500} defaultValue={group?.description} />
      <Field
        label="For"
        name="audience"
        defaultValue={group?.audience}
        options={[
          ["active", "Active Users"],
          ["future", "Future Users"],
        ]}
      />
    </FormModal>
  );
}

function Groups() {
  const list = useList<SupportGroup>("/admin/support-group");
  const { busy, run } = useAction();
  const [form, setForm] = useState<{ group?: SupportGroup } | null>(null);
  return (
    <>
      <div className="flex justify-end">
        <Button kind="primary" onClick={() => setForm({})}>
          New Group
        </Button>
      </div>
      <Rows list={list} entity="groups">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {list.rows.map((group) => {
            const active = group.isActive !== false;
            return (
              <Card key={group._id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-semibold text-white">{group.title}</h3>
                    <StatusBadge status={active ? "active" : "rejected"} label={active ? "Active" : "Disabled"} />
                  </div>
                  <p className="text-xs text-gray-400 mt-2 leading-relaxed">{group.description}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <TypeBadge type={group.audience} />
                    {group.postCount} post{group.postCount === 1 ? "" : "s"}
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/content?group=${group._id}`} className={buttonClass("plain", true)}>
                      View Posts
                    </Link>
                    <Button small onClick={() => setForm({ group })}>
                      Edit
                    </Button>
                    <Button
                      small
                      kind={active ? "danger" : "success"}
                      disabled={busy}
                      onClick={() =>
                        run(
                          () => api.patch(`/admin/support-group/${group._id}`, { isActive: !active }),
                          active ? "Group disabled" : "Group enabled",
                        )
                      }
                    >
                      {active ? "Disable" : "Enable"}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </Rows>
      {form && <GroupFormModal group={form.group} onClose={() => setForm(null)} />}
    </>
  );
}

function Meetups() {
  const [status, setStatus] = useState("");
  const [when, setWhen] = useState("");
  const list = useList<Meetup>("/admin/meetup", { status, when });
  return (
    <>
      <PageBar>
        <FilterSelect
          label="Any Decision"
          value={status}
          onChange={setStatus}
          options={[
            ["pending", "Pending"],
            ["approved", "Approved"],
            ["rejected", "Rejected"],
          ]}
        />
        <FilterSelect
          label="Any Time"
          value={when}
          onChange={setWhen}
          options={[
            ["upcoming", "Upcoming"],
            ["past", "Past"],
          ]}
        />
      </PageBar>
      <Rows list={list} entity="meetups">
        <div className="space-y-3">
          {list.rows.map((meet) => (
            <Card key={meet._id}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-white">{meet.title}</h3>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400 mt-2">
                    <span>Host: {meet.host?.name ?? "Deleted user"}</span>
                    <span>{formatDateTime(meet.startAt)}</span>
                    <span>{meet.venue}</span>
                    <span>
                      {meet.participantCount} participant{meet.participantCount === 1 ? "" : "s"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={meet.status} />
                  <Link href={`/community/${meet._id}`} className={buttonClass("plain", true)}>
                    {meet.status === "pending" ? "Review" : "View"}
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Rows>
    </>
  );
}

function Community() {
  const first = useSearchParams().get("tab") === "meetups" ? "meetups" : "groups";
  const [tab, setTab] = useState<"groups" | "meetups">(first);
  const waiting = useCount("/admin/meetup", { status: "pending" });
  return (
    <div className="w-full space-y-4">
      <Tabs
        tabs={[
          { value: "groups", label: "Support Groups" },
          { value: "meetups", label: "Community Meets", count: waiting || undefined },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "groups" ? <Groups /> : <Meetups />}
    </div>
  );
}

export default function CommunityPage() {
  return (
    <Suspense>
      <Community />
    </Suspense>
  );
}
