"use client";

import React, { useState } from "react";
import {
  Column,
  DataTable,
  Person,
  SearchBox,
  StatusBadge,
  Tabs,
  ViewLink,
} from "@/components/ui/kit";
import { useCount, useDebounced, useList } from "@/lib/api";
import { formatDate, limbLabel, placeOf } from "@/lib/format";
import type { VerificationRow } from "@/types/api";

const COLUMNS: Column<VerificationRow>[] = [
  {
    head: "User",
    cell: (v) => (
      <Person name={v.user?.name} detail={v.user && placeOf(v.user)} image={v.user?.image} />
    ),
  },
  {
    head: "Bionic product",
    cell: (v) => (
      <>
        <p className="font-semibold text-white">{v.product?.name ?? "Removed product"}</p>
        <p className="text-[11px] text-gray-500">
          {v.product?.pioneer?.name ?? v.product?.manufacturerName}
        </p>
      </>
    ),
  },
  { head: "Limb", cell: (v) => limbLabel(v.product?.limbSide) },
  { head: "Submission date", cell: (v) => formatDate(v.createdAt), className: "text-gray-400" },
  {
    head: "Status",
    cell: (v) => (
      <StatusBadge status={v.status} label={v.status === "rejected" ? "Unsuccessful" : undefined} />
    ),
  },
  {
    head: "Actions",
    cell: (v) => (
      <ViewLink href={`/verifications/${v._id}`}>{v.status === "pending" ? "Review" : "View"}</ViewLink>
    ),
  },
];

const PATH = "/admin/verification";

export default function VerificationsPage() {
  const [status, setStatus] = useState<VerificationRow["status"]>("pending");
  const [search, setSearch] = useState("");
  const tabs = [
    { value: "pending", label: "Pending", count: useCount(PATH, { status: "pending" }) },
    { value: "approved", label: "Approved", count: useCount(PATH, { status: "approved" }) },
    { value: "rejected", label: "Unsuccessful", count: useCount(PATH, { status: "rejected" }) },
  ] as const;
  const list = useList<VerificationRow>(PATH, { status, searchTerm: useDebounced(search) });
  return (
    <div className="w-full space-y-4">
      <Tabs tabs={tabs} value={status} onChange={setStatus} />
      <SearchBox value={search} onChange={setSearch} placeholder="Search by user or product..." />
      <DataTable list={list} columns={COLUMNS} entity="verifications" />
    </div>
  );
}
