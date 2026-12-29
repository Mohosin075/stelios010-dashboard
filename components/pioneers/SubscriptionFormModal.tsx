"use client";

import React from "react";
import { Field, FormModal } from "@/components/ui/kit";
import { api, useAction, useApi } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { PioneerRow, SubscriptionStats } from "@/types/api";

// records a subscription that was paid outside the app; it charges nobody
export function SubscriptionFormModal({
  pioneer,
  onClose,
}: {
  pioneer?: { _id: string; name: string };
  onClose: () => void;
}) {
  const { data: stats } = useApi<SubscriptionStats>("/admin/subscription/stats");
  const { data: pioneers } = useApi<PioneerRow[]>(
    pioneer ? null : "/admin/pioneer?status=active&subscribed=false&limit=100&sortBy=name&sortOrder=asc",
  );
  const { busy, run } = useAction();
  const price = (plan: "monthly" | "annual") => (stats ? ` · ${formatMoney(stats.prices[plan])}` : "");
  return (
    <FormModal
      title="Add Subscription"
      submit="Add Subscription"
      busy={busy}
      onClose={onClose}
      onSubmit={({ startAt, note, ...values }) =>
        run(
          () =>
            api.post("/admin/subscription", {
              ...values,
              ...(note && { note }),
              // midday keeps the chosen day in every time zone near ours
              ...(startAt &&
                startAt !== today() && { startAt: new Date(`${startAt}T12:00`).toISOString() }),
            }),
          "Subscription added",
        )
      }
    >
      <p className="text-xs text-gray-400">
        Records a payment made outside the app. No card is charged.
      </p>
      <Field
        label="Pioneer"
        name="pioneer"
        required
        options={
          pioneer
            ? [[pioneer._id, pioneer.name]]
            : [["", "Choose a Pioneer"], ...(pioneers ?? []).map((p) => [p._id, p.name] as const)]
        }
      />
      <Field
        label="Plan"
        name="plan"
        options={[
          ["monthly", `Monthly${price("monthly")}`],
          ["annual", `Annual${price("annual")}`],
        ]}
      />
      <Field label="Start Date" name="startAt" type="date" max={today()} defaultValue={today()} />
      <Field label="Note" name="note" maxLength={300} placeholder="Invoice number, for example" />
    </FormModal>
  );
}

const today = () => new Date().toLocaleDateString("en-CA");
