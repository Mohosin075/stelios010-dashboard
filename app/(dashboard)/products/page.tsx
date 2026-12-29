"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Badge,
  buttonClass,
  Column,
  DataTable,
  FilterSelect,
  PageBar,
  Photo,
  SearchBox,
  StatusBadge,
  ViewLink,
} from "@/components/ui/kit";
import { useApi, useDebounced, useList } from "@/lib/api";
import { CATEGORIES, categoryLabel, limbLabel } from "@/lib/format";
import type { PioneerRow, ProductRow } from "@/types/api";

const COLUMNS: Column<ProductRow>[] = [
  {
    head: "Product",
    cell: (p) => (
      <div className="flex items-center gap-3">
        <Photo src={p.images[0]} className="w-8 h-8 rounded-lg shrink-0" />
        <p className="font-semibold text-white truncate max-w-60">{p.name}</p>
      </div>
    ),
  },
  { head: "Pioneer", cell: (p) => p.pioneer?.name ?? p.manufacturerName ?? "—" },
  { head: "Limb category", cell: (p) => limbLabel(p.limbSide) },
  { head: "Product type", cell: (p) => <Badge tone="gray">{categoryLabel(p.category)}</Badge> },
  { head: "Active users", cell: (p) => p.activeUsers, className: "text-[#FFC800] font-bold" },
  {
    head: "Status",
    cell: (p) => <StatusBadge status={p.status} label={p.status === "approved" ? "Active" : undefined} />,
  },
  { head: "Actions", cell: (p) => <ViewLink href={`/products/${p._id}`}>View / Edit</ViewLink> },
];

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [limbSide, setLimbSide] = useState("");
  const [category, setCategory] = useState("");
  const [pioneer, setPioneer] = useState("");
  const [status, setStatus] = useState("approved");
  const { data: pioneers } = useApi<PioneerRow[]>(
    "/admin/pioneer?status=active&limit=100&sortBy=name&sortOrder=asc",
  );
  const list = useList<ProductRow>("/admin/product", {
    limbSide,
    category,
    pioneer,
    status,
    searchTerm: useDebounced(search),
  });
  return (
    <div className="w-full space-y-4">
      <PageBar>
        <SearchBox value={search} onChange={setSearch} placeholder="Search products..." />
        <FilterSelect
          label="Category"
          value={limbSide}
          onChange={setLimbSide}
          options={[
            ["upper", "Upper Limb"],
            ["lower", "Lower Limb"],
          ]}
        />
        <FilterSelect
          label="Product Type"
          value={category}
          onChange={setCategory}
          options={CATEGORIES.map((c) => [c, categoryLabel(c)] as const)}
        />
        <FilterSelect
          label="Pioneer"
          value={pioneer}
          onChange={setPioneer}
          options={(pioneers ?? []).map((p) => [p._id, p.name] as const)}
        />
        <FilterSelect
          label="Any Status"
          value={status}
          onChange={setStatus}
          options={[
            ["approved", "Active"],
            ["inactive", "Inactive"],
            ["pending", "Pending"],
            ["rejected", "Rejected"],
          ]}
        />
        <Link href="/products/new" className={`${buttonClass("primary")} ml-auto`}>
          New Product
        </Link>
      </PageBar>
      <DataTable list={list} columns={COLUMNS} entity="products" />
    </div>
  );
}
