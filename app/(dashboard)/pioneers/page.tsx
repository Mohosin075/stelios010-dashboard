"use client";

import React, { useState } from "react";
import { PioneerFormModal } from "@/components/pioneers/PioneerFormModal";
import {
  Badge,
  Button,
  Column,
  DataTable,
  FilterSelect,
  PageBar,
  Person,
  SearchBox,
  StatusBadge,
  ViewLink,
} from "@/components/ui/kit";
import { useDebounced, useList } from "@/lib/api";
import { formatDate, placeOf } from "@/lib/format";
import type { PioneerRow } from "@/types/api";

export default function PioneersPage() {
  const [search, setSearch] = useState("");
  const [claimed, setClaimed] = useState("");
  const [subscribed, setSubscribed] = useState("");
  const [form, setForm] = useState<{ pioneer?: PioneerRow } | null>(null);
  const list = useList<PioneerRow>("/admin/pioneer", {
    status: "active",
    claimed,
    subscribed,
    searchTerm: useDebounced(search),
  });

  const columns: Column<PioneerRow>[] = [
    { head: "Pioneer", cell: (p) => <Person name={p.name} detail={p.pioneer?.website} image={p.image} /> },
    { head: "Location", cell: (p) => (p.country || p.city ? placeOf(p) : p.pioneer?.location || "—") },
    { head: "Products", cell: (p) => `${p.productCount} product${p.productCount === 1 ? "" : "s"}` },
    {
      head: "Claimed",
      cell: (p) => (p.isClaimed ? <Badge tone="green">Claimed</Badge> : <Badge tone="gray">Unclaimed</Badge>),
    },
    { head: "Subscription", cell: (p) => <StatusBadge status={p.subscriptionStatus} /> },
    { head: "Verified", cell: (p) => <StatusBadge status={p.isBadgeVerified ? "verified" : "unverified"} /> },
    { head: "Created", cell: (p) => formatDate(p.createdAt), className: "text-gray-400" },
    {
      head: "Actions",
      cell: (p) => (
        <div className="flex items-center gap-3">
          <ViewLink href={`/pioneers/${p._id}`} />
          <Button small onClick={() => setForm({ pioneer: p })}>
            Edit
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="w-full space-y-4">
      <PageBar>
        <SearchBox value={search} onChange={setSearch} placeholder="Search pioneers..." />
        <FilterSelect
          label="Claimed Status"
          value={claimed}
          onChange={setClaimed}
          options={[
            ["true", "Claimed"],
            ["false", "Unclaimed"],
          ]}
        />
        <FilterSelect
          label="Subscription"
          value={subscribed}
          onChange={setSubscribed}
          options={[
            ["true", "Active"],
            ["false", "Not subscribed"],
          ]}
        />
        <Button kind="primary" className="ml-auto" onClick={() => setForm({})}>
          New Pioneer
        </Button>
      </PageBar>
      <DataTable list={list} columns={columns} entity="pioneers" />
      {form && <PioneerFormModal pioneer={form.pioneer} onClose={() => setForm(null)} />}
    </div>
  );
}
