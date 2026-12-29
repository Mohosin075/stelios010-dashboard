"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import {
  BackLink,
  Badge,
  Button,
  Card,
  ConfirmModal,
  Loaded,
  Person,
  Photo,
  StatusBadge,
} from "@/components/ui/kit";
import { api, useAction, useApi } from "@/lib/api";
import { formatDate, limbLabel, placeOf } from "@/lib/format";
import type { VerificationDetail } from "@/types/api";

export default function ReviewVerificationPage() {
  const { id } = useParams<{ id: string }>();
  const query = useApi<VerificationDetail>(`/admin/verification/${id}`);
  const { busy, run } = useAction();
  const [rejecting, setRejecting] = useState(false);
  const [broken, setBroken] = useState(false);
  const path = `/admin/verification/${id}`;

  return (
    <div className="w-full space-y-5">
      <BackLink href="/verifications">Back to Verifications</BackLink>
      <Loaded query={query}>
        {(item) => (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-4 space-y-4">
              <Card title="User">
                <Person
                  name={item.user?.name}
                  detail={item.user && `${item.user.email} · ${placeOf(item.user)}`}
                  image={item.user?.image}
                />
              </Card>
              <Card title="Product">
                <Photo
                  src={item.product?.images?.[0]}
                  className="w-full h-32 rounded-xl border border-white/[0.06]"
                />
                <div className="space-y-2">
                  <p className="font-bold text-white text-sm">
                    {item.product?.name ?? "Removed product"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {item.product?.pioneer?.name ?? item.product?.manufacturerName}
                  </p>
                  <Badge tone="gray">{limbLabel(item.product?.limbSide)}</Badge>
                </div>
              </Card>
              <Card title="Verification Status">
                <div>
                  {item.devices.map((device) => (
                    <div
                      key={device._id}
                      className="flex items-center justify-between py-2 text-xs border-b border-[#1A1C24] last:border-b-0"
                    >
                      <span className="text-gray-300 font-medium">
                        {device.product?.name ?? "Removed product"}
                      </span>
                      <StatusBadge
                        status={device.verification === "none" ? "unverified" : device.verification}
                        label={device.verification === "rejected" ? "Unsuccessful" : undefined}
                      />
                    </div>
                  ))}
                  {item.devices.length === 0 && (
                    <p className="text-xs text-gray-500">This member has no products now.</p>
                  )}
                </div>
              </Card>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <Card title="Video Verification">
                {item.hasVideo && !broken ? (
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    src={`/api/backend${path}/video`}
                    onError={() => setBroken(true)}
                    className="w-full h-80 sm:h-96 bg-black border border-white/[0.08] rounded-2xl"
                  />
                ) : (
                  <div className="w-full h-80 bg-[#0D0E12]/90 border border-white/[0.08] rounded-2xl flex items-center justify-center text-xs text-gray-500 px-6 text-center">
                    {item.hasVideo
                      ? "This video can't be played."
                      : "The video was deleted after the decision, to protect the member's privacy."}
                  </div>
                )}
                <p className="text-xs text-gray-500">Submitted {formatDate(item.createdAt)}</p>
              </Card>

              {item.status === "pending" ? (
                <Card className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-white">Review Decision</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      The video is deleted once you decide.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Button kind="danger" disabled={busy} onClick={() => setRejecting(true)}>
                      Mark Unsuccessful
                    </Button>
                    <Button
                      kind="primary"
                      disabled={busy}
                      onClick={() =>
                        run(() => api.patch(path, { status: "approved" }), "Verification approved")
                      }
                    >
                      Approve Verification
                    </Button>
                  </div>
                </Card>
              ) : (
                <div
                  className={
                    item.status === "approved"
                      ? "border border-green-500/20 bg-green-500/10 rounded-2xl p-5 space-y-1.5"
                      : "border border-red-500/20 bg-red-500/10 rounded-2xl p-5 space-y-1.5"
                  }
                >
                  <h3
                    className={
                      item.status === "approved"
                        ? "text-sm font-bold text-[#10B981]"
                        : "text-sm font-bold text-red-400"
                    }
                  >
                    {item.status === "approved" ? "Verification Approved" : "Marked Unsuccessful"}
                    {item.reviewedBy && ` by ${item.reviewedBy.name}`}
                  </h3>
                  {item.rejectReason && <p className="text-xs text-gray-300">{item.rejectReason}</p>}
                </div>
              )}
            </div>

            {rejecting && (
              <ConfirmModal
                title="Mark Verification Unsuccessful"
                text="The member sees this reason and can send another video."
                reason="Why did the video not pass?"
                submit="Confirm"
                busy={busy}
                onClose={() => setRejecting(false)}
                onConfirm={(rejectReason) =>
                  run(
                    () => api.patch(path, { status: "rejected", rejectReason }),
                    "Marked unsuccessful",
                  )
                }
              />
            )}
          </div>
        )}
      </Loaded>
    </div>
  );
}
