"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { PioneerFormModal } from "@/components/pioneers/PioneerFormModal";
import { SubscriptionFormModal } from "@/components/pioneers/SubscriptionFormModal";
import {
  Avatar,
  BackLink,
  Badge,
  Button,
  Card,
  ConfirmModal,
  Info,
  Loaded,
  Photo,
  StatusBadge,
  ViewLink,
} from "@/components/ui/kit";
import { api, useAction, useApi } from "@/lib/api";
import { capitalize, categoryLabel, countryName, formatDate, formatMoney, placeOf } from "@/lib/format";
import type { PioneerDetail } from "@/types/api";

export default function PioneerDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const query = useApi<PioneerDetail>(`/admin/pioneer/${id}`);
  const { busy, run } = useAction();
  const [dialog, setDialog] = useState<"edit" | "subscribe" | "cancel" | null>(null);
  const close = () => setDialog(null);

  return (
    <div className="w-full space-y-4">
      <BackLink href="/pioneers">Back to Pioneers</BackLink>
      <Loaded query={query}>
        {(pioneer) => {
          const active = pioneer.subscriptions.find((s) => s.status === "active");
          const shown = active ?? pioneer.subscriptions[0];
          return (
            <>
              <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Avatar name={pioneer.name} image={pioneer.image} size="lg" />
                  <div>
                    <h2 className="text-lg font-bold text-white tracking-tight">{pioneer.name}</h2>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {[placeOf(pioneer), pioneer.pioneer?.website].filter((x) => x && x !== "—").join(" · ")}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2.5">
                      {pioneer.status !== "active" && <StatusBadge status={pioneer.status} />}
                      <Badge tone={pioneer.isClaimed ? "green" : "gray"}>
                        {pioneer.isClaimed ? "Claimed" : "Unclaimed"}
                      </Badge>
                      <StatusBadge status={pioneer.isBadgeVerified ? "verified" : "unverified"} />
                      <StatusBadge
                        status={pioneer.subscriptionStatus}
                        label={`Subscription: ${capitalize(pioneer.subscriptionStatus)}`}
                      />
                    </div>
                  </div>
                </div>
                <Button kind="primary" onClick={() => setDialog("edit")}>
                  Edit Pioneer
                </Button>
              </Card>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                <Card title="Company Information">
                  <Info label="Name">{pioneer.name}</Info>
                  <Info label="Email">{pioneer.email}</Info>
                  <Info label="Short Bio">{pioneer.pioneer?.description}</Info>
                  <Info label="Country">{countryName(pioneer.country)}</Info>
                  <Info label="Region">{pioneer.state}</Info>
                  <Info label="City">{pioneer.city}</Info>
                  <Info label="Website">{pioneer.pioneer?.website}</Info>
                </Card>

                <div className="space-y-4">
                  <Card title={`Products (${pioneer.products.length})`}>
                    {pioneer.products.length === 0 && (
                      <p className="text-xs text-gray-500">No products yet.</p>
                    )}
                    {pioneer.products.map((product) => (
                      <div
                        key={product._id}
                        className="bg-[#0D0E12]/80 border border-white/[0.06] rounded-xl p-3 flex items-center gap-3"
                      >
                        <Photo src={product.images?.[0]} className="w-10 h-10 rounded-lg shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-white truncate">{product.name}</p>
                          <p className="text-xs text-gray-500">{categoryLabel(product.category)}</p>
                        </div>
                        <StatusBadge
                          status={product.status ?? ""}
                          label={product.status === "approved" ? "Active" : undefined}
                        />
                        <ViewLink href={`/products/${product._id}`}>Edit</ViewLink>
                      </div>
                    ))}
                  </Card>

                  <Card title="Subscription">
                    {shown ? (
                      <dl className="divide-y divide-white/[0.04] text-xs">
                        {[
                          ["Plan", `${capitalize(shown.plan)} · ${formatMoney(shown.amountCents)}`],
                          ["Status", capitalize(shown.status)],
                          ["Start Date", formatDate(shown.startAt)],
                          [active ? "Renewal Date" : "Ended", formatDate(shown.renewAt)],
                          ["Note", shown.note],
                        ].map(
                          ([label, value]) =>
                            value && (
                              <div key={label} className="flex justify-between gap-4 py-2.5">
                                <dt className="text-gray-500">{label}</dt>
                                <dd className="text-gray-200 font-semibold text-right">{value}</dd>
                              </div>
                            ),
                        )}
                      </dl>
                    ) : (
                      <p className="text-xs text-gray-500">This Pioneer never had a subscription.</p>
                    )}
                    <div className="flex gap-2">
                      {active ? (
                        <>
                          <Button
                            disabled={busy}
                            onClick={() =>
                              run(
                                () => api.patch(`/admin/subscription/${active._id}`, { action: "renew" }),
                                "Renewed for one more period",
                              )
                            }
                          >
                            Record Renewal
                          </Button>
                          <Button kind="danger" onClick={() => setDialog("cancel")}>
                            Cancel Subscription
                          </Button>
                        </>
                      ) : (
                        pioneer.status === "active" && (
                          <Button kind="primary" onClick={() => setDialog("subscribe")}>
                            Add Subscription
                          </Button>
                        )
                      )}
                    </div>
                  </Card>
                </div>
              </div>

              {dialog === "edit" && <PioneerFormModal pioneer={pioneer} onClose={close} />}
              {dialog === "subscribe" && <SubscriptionFormModal pioneer={pioneer} onClose={close} />}
              {dialog === "cancel" && active && (
                <ConfirmModal
                  title="Cancel Subscription"
                  text={`${pioneer.name} loses the subscriber features at once. This does not refund anything.`}
                  submit="Cancel Subscription"
                  busy={busy}
                  onClose={close}
                  onConfirm={() =>
                    run(
                      () => api.patch(`/admin/subscription/${active._id}`, { action: "cancel" }),
                      "Subscription cancelled",
                    )
                  }
                />
              )}
            </>
          );
        }}
      </Loaded>
    </div>
  );
}
