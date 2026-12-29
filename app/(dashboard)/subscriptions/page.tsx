"use client";

import React, { useState } from "react";
import { SubscriptionFormModal } from "@/components/pioneers/SubscriptionFormModal";
import { StatCard } from "@/components/dashboard/StatCard";
import {
  Badge,
  Button,
  Card,
  Column,
  DataTable,
  FilterSelect,
  Loaded,
  PageBar,
  Person,
  SearchBox,
  StatusBadge,
  ViewLink,
} from "@/components/ui/kit";
import { useApi, useDebounced, useList } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import type { SubscriptionRow, SubscriptionStats } from "@/types/api";

const pioneerOf = (row: SubscriptionRow) => (typeof row.pioneer === "object" ? row.pioneer : null);

const COLUMNS: Column<SubscriptionRow>[] = [
  {
    head: "Pioneer",
    cell: (s) => <Person name={pioneerOf(s)?.name ?? "Removed Pioneer"} image={pioneerOf(s)?.image} />,
  },
  {
    head: "Plan",
    cell: (s) =>
      s.plan === "annual" ? <Badge tone="gold">Annual</Badge> : <Badge tone="blue">Monthly</Badge>,
  },
  { head: "Amount", cell: (s) => formatMoney(s.amountCents), className: "text-[#FFC800] font-bold" },
  { head: "Start date", cell: (s) => formatDate(s.startAt), className: "text-gray-400" },
  { head: "Renewal date", cell: (s) => formatDate(s.renewAt), className: "text-gray-400" },
  { head: "Status", cell: (s) => <StatusBadge status={s.status} /> },
  {
    head: "Actions",
    cell: (s) => (pioneerOf(s) ? <ViewLink href={`/pioneers/${pioneerOf(s)!._id}`}>Manage</ViewLink> : "—"),
  },
];

export default function SubscriptionsPage() {
  const [search, setSearch] = useState("");
  const [plan, setPlan] = useState("");
  const [status, setStatus] = useState("");
  const [adding, setAdding] = useState(false);
  const stats = useApi<SubscriptionStats>("/admin/subscription/stats");
  const list = useList<SubscriptionRow>("/admin/subscription", {
    plan,
    status,
    searchTerm: useDebounced(search),
  });
  return (
    <div className="w-full space-y-4">
      <Loaded query={stats}>
        {(s) => (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
              <StatCard label="Active subscriptions" value={s.active} subtext="Running now" color="green" />
              <StatCard label="Monthly plans" value={s.monthlyPlans} subtext="Active" />
              <StatCard label="Annual plans" value={s.annualPlans} subtext="Active" />
              <StatCard
                label="Monthly revenue"
                value={formatMoney(s.monthlyRevenueCents)}
                subtext={`${formatMoney(s.prices.monthly)}/month each`}
                color="yellow"
              />
              <StatCard
                label="Annual revenue"
                value={formatMoney(s.annualRevenueCents)}
                subtext={`${formatMoney(s.prices.annual)}/year each`}
                color="yellow"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(
                [
                  ["Monthly Plan", "Billed monthly. Cancel anytime.", `${formatMoney(s.prices.monthly)}/month`],
                  ["Annual Plan", "Full refund within first 30 days.", `${formatMoney(s.prices.annual)}/year`],
                ] as const
              ).map(([name, text, price]) => (
                <Card key={name}>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-white">{name}</h3>
                      <p className="text-xs text-gray-400 mt-0.5">{text}</p>
                    </div>
                    <p className="text-lg font-bold text-[#FFC800]">{price}</p>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}
      </Loaded>
      <PageBar>
        <SearchBox value={search} onChange={setSearch} placeholder="Search pioneers..." />
        <FilterSelect
          label="Plan Type"
          value={plan}
          onChange={setPlan}
          options={[
            ["monthly", "Monthly"],
            ["annual", "Annual"],
          ]}
        />
        <FilterSelect
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            ["active", "Active"],
            ["expired", "Expired"],
            ["cancelled", "Cancelled"],
          ]}
        />
        <Button kind="primary" className="ml-auto" onClick={() => setAdding(true)}>
          Add Subscription
        </Button>
      </PageBar>
      <DataTable list={list} columns={COLUMNS} entity="subscriptions" />
      {adding && <SubscriptionFormModal onClose={() => setAdding(false)} />}
    </div>
  );
}
