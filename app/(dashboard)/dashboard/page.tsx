"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { StatCard } from "@/components/dashboard/StatCard";
import { RevenueSubCard } from "@/components/dashboard/RevenueSubCard";
import { PendingActionsCard } from "@/components/dashboard/PendingActionsCard";
import { RecentActivityCard } from "@/components/dashboard/RecentActivityCard";
import { Card, Loaded } from "@/components/ui/kit";
import { useApi } from "@/lib/api";
import { formatMoney, timeAgo } from "@/lib/format";
import type { DashboardStats } from "@/types/api";
import type { PendingAction } from "@/types/dashboard";

const pendingOf = ({ pending }: DashboardStats): PendingAction[] => [
  { id: "verifications", title: "Bionic verifications", count: pending.verifications, badgeType: "yellow", link: "/verifications" },
  { id: "pioneers", title: "Missing Pioneer submissions", count: pending.pioneers, badgeType: "purple", link: "/submissions" },
  { id: "products", title: "Missing product submissions", count: pending.products, badgeType: "purple", link: "/submissions?tab=products" },
  { id: "meetups", title: "Meetup requests", count: pending.meetups, badgeType: "yellow", link: "/community?tab=meetups" },
  { id: "reports", title: "Open reports", count: pending.reports, badgeType: "red", link: "/reports" },
  { id: "contacts", title: "Unread messages", count: pending.contacts, badgeType: "green", link: "/contact-genb?tab=unread" },
];

export default function DashboardPage() {
  const router = useRouter();
  const query = useApi<DashboardStats>("/admin/stats");
  return (
    <Loaded query={query}>
      {(stats) => {
        const { users, pioneers, pending, subscriptions } = stats;
        const share = (n: number) =>
          users.total ? `${Math.round((n / users.total) * 100)}% of members` : "No members yet";
        return (
          <div className="w-full space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5">
              <StatCard label="Total users" value={users.total.toLocaleString()} subtext={`+${users.newThisWeek} this week`} />
              <StatCard label="Active users" value={users.active.toLocaleString()} subtext={share(users.active)} color="green" />
              <StatCard label="Future users" value={users.future.toLocaleString()} subtext={share(users.future)} color="blue" />
              <StatCard label="Pioneers" value={pioneers.total.toLocaleString()} subtext={`${pioneers.subscribed} subscribed`} color="yellow" />
              <StatCard label="Pending verif." value={pending.verifications} subtext="Waiting for review" color="yellow" />
              <StatCard
                label="Active subs"
                value={subscriptions.active}
                subtext={`${subscriptions.annualPlans} annual, ${subscriptions.monthlyPlans} monthly`}
                color="yellow"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
              <Card title="Pioneer Subscription Revenue">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <RevenueSubCard item={{ title: "Monthly Revenue", amount: formatMoney(subscriptions.monthlyRevenueCents), detail: "From monthly plans" }} />
                  <RevenueSubCard item={{ title: "Annual Revenue", amount: formatMoney(subscriptions.annualRevenueCents), detail: "From annual plans" }} />
                  <RevenueSubCard item={{ title: "Active Monthly Plans", amount: subscriptions.monthlyPlans, detail: `${formatMoney(subscriptions.prices.monthly)}/month each` }} />
                  <RevenueSubCard item={{ title: "Active Annual Plans", amount: subscriptions.annualPlans, detail: `${formatMoney(subscriptions.prices.annual)}/year each` }} />
                </div>
              </Card>
              <PendingActionsCard
                actions={pendingOf(stats)}
                onActionClick={(action) => action.link && router.push(action.link)}
              />
            </div>

            <RecentActivityCard
              activities={stats.activity.map((item) => ({
                id: `${item.type}-${item.refId}`,
                type: item.type,
                title: item.title,
                subtitle: item.subtitle,
                timestamp: timeAgo(item.createdAt),
              }))}
            />
          </div>
        );
      }}
    </Loaded>
  );
}
