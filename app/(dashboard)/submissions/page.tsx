"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Column, DataTable, StatusBadge, Tabs, ViewLink } from "@/components/ui/kit";
import { useCount, useList } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { PioneerRow, ProductRow } from "@/types/api";

const review = (kind: string, row: { _id: string; status: string }) => (
  <ViewLink href={`/submissions/${row._id}?type=${kind}`}>
    {row.status === "pending" ? "Review" : "View"}
  </ViewLink>
);

const PIONEERS: Column<PioneerRow>[] = [
  { head: "Pioneer name", cell: (p) => p.name, className: "font-semibold text-white" },
  { head: "Website", cell: (p) => p.pioneer?.website || "—", className: "text-[#38BDF8]" },
  { head: "Submitted by", cell: (p) => p.pioneer?.submittedBy?.name ?? "Deleted user" },
  { head: "Date", cell: (p) => formatDate(p.createdAt), className: "text-gray-400" },
  {
    head: "Status",
    cell: (p) => <StatusBadge status={p.status} label={p.status === "active" ? "Approved" : undefined} />,
  },
  { head: "Review", cell: (p) => review("pioneer", p) },
];

const PRODUCTS: Column<ProductRow>[] = [
  { head: "Product name", cell: (p) => p.name, className: "font-semibold text-white" },
  { head: "Pioneer name", cell: (p) => p.pioneer?.name ?? p.manufacturerName ?? "—" },
  { head: "Submitted by", cell: (p) => p.submittedBy?.name ?? "Deleted user" },
  { head: "Date", cell: (p) => formatDate(p.createdAt), className: "text-gray-400" },
  {
    head: "Status",
    cell: (p) => <StatusBadge status={p.status} label={p.status === "inactive" ? "Approved" : undefined} />,
  },
  { head: "Review", cell: (p) => review("product", p) },
];

function PioneerSubmissions() {
  const list = useList<PioneerRow>("/admin/pioneer", { submitted: "true" });
  return <DataTable list={list} columns={PIONEERS} entity="submissions" />;
}
function ProductSubmissions() {
  const list = useList<ProductRow>("/admin/product", { submitted: "true" });
  return <DataTable list={list} columns={PRODUCTS} entity="submissions" />;
}

function Submissions() {
  const first = useSearchParams().get("tab") === "products" ? "products" : "pioneers";
  const [tab, setTab] = useState<"pioneers" | "products">(first);
  const tabs = [
    {
      value: "pioneers",
      label: "Missing Pioneers",
      count: useCount("/admin/pioneer", { submitted: "true", status: "pending" }),
    },
    {
      value: "products",
      label: "Missing Products",
      count: useCount("/admin/product", { submitted: "true", status: "pending" }),
    },
  ] as const;
  return (
    <div className="w-full space-y-4">
      <Tabs tabs={tabs} value={tab} onChange={setTab} />
      {tab === "pioneers" ? <PioneerSubmissions /> : <ProductSubmissions />}
    </div>
  );
}

export default function SubmissionsPage() {
  return (
    <Suspense>
      <Submissions />
    </Suspense>
  );
}
