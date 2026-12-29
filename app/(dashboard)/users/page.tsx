"use client";

import React, { useState } from "react";
import { UserEditModal } from "@/components/users/UserEditModal";
import {
  Button,
  Column,
  DataTable,
  FilterSelect,
  PageBar,
  Person,
  SearchBox,
  StatusBadge,
  Tabs,
  TypeBadge,
  ViewLink,
} from "@/components/ui/kit";
import { useDebounced, useList } from "@/lib/api";
import { capitalize, formatDate, placeOf } from "@/lib/format";
import type { UserRow } from "@/types/api";

const TABS = [
  { value: "", label: "All Users" },
  { value: "active", label: "Active Users" },
  { value: "future", label: "Future Users" },
] as const;

const bionicOf = (user: UserRow) => {
  if (user.deviceCount) return `${user.deviceCount} product${user.deviceCount === 1 ? "" : "s"}`;
  return user.interestedIn?.length ? `Looking for: ${user.interestedIn.map(capitalize).join(", ")}` : "—";
};

export default function UsersPage() {
  const [accountType, setAccountType] = useState<(typeof TABS)[number]["value"]>("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [verification, setVerification] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const list = useList<UserRow>("/admin/user", {
    accountType,
    status,
    verification,
    searchTerm: useDebounced(search),
  });

  const columns: Column<UserRow>[] = [
    { head: "User", cell: (u) => <Person name={u.name} detail={u.email} image={u.image} /> },
    { head: "Profile type", cell: (u) => <TypeBadge type={u.accountType} /> },
    { head: "Location", cell: placeOf },
    { head: "Bionic / Looking for", cell: bionicOf },
    { head: "Verification", cell: (u) => <StatusBadge status={u.verification} /> },
    { head: "Joined", cell: (u) => formatDate(u.createdAt), className: "text-gray-400" },
    { head: "Status", cell: (u) => <StatusBadge status={u.status} /> },
    {
      head: "Actions",
      cell: (u) => (
        <div className="flex items-center gap-3">
          <ViewLink href={`/users/${u._id}`} />
          <Button small onClick={() => setEditing(u._id)}>
            Manage
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="w-full space-y-4">
      <Tabs tabs={TABS} value={accountType} onChange={setAccountType} />
      <PageBar>
        <SearchBox value={search} onChange={setSearch} placeholder="Search users..." />
        <FilterSelect
          label="Account Status"
          value={status}
          onChange={setStatus}
          options={[
            ["active", "Active"],
            ["suspended", "Suspended"],
          ]}
        />
        <FilterSelect
          label="Verification Status"
          value={verification}
          onChange={setVerification}
          options={[
            ["verified", "Verified"],
            ["pending", "Pending"],
            ["unverified", "Unverified"],
          ]}
        />
      </PageBar>
      <DataTable list={list} columns={columns} entity="users" />
      {editing && <UserEditModal id={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
