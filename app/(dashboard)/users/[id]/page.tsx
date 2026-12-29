"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { UserEditModal } from "@/components/users/UserEditModal";
import {
  Avatar,
  BackLink,
  Button,
  Card,
  ConfirmModal,
  Info,
  Loaded,
  StatusBadge,
  TypeBadge,
} from "@/components/ui/kit";
import { api, useAction, useApi } from "@/lib/api";
import { capitalize, categoryLabel, countryName, formatDate, formatDateTime } from "@/lib/format";
import type { UserDetail } from "@/types/api";

export default function UserDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const query = useApi<UserDetail>(`/admin/user/${id}`);
  const { busy, run } = useAction();
  const [dialog, setDialog] = useState<"edit" | "suspend" | null>(null);

  return (
    <div className="w-full space-y-5">
      <BackLink href="/users">Back to Users</BackLink>
      <Loaded query={query}>
        {(user) => (
          <>
            <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Avatar name={user.name} image={user.image} size="lg" />
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">{user.name}</h2>
                  <p className="text-xs text-gray-400 mt-0.5">{user.email}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-2.5">
                    <TypeBadge type={user.accountType} />
                    <StatusBadge status={user.status} />
                    <StatusBadge status={user.verification} />
                    <span className="text-xs text-gray-500">Joined {formatDate(user.createdAt)}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => setDialog("edit")}>Edit</Button>
                {user.status === "active" ? (
                  <Button kind="danger" onClick={() => setDialog("suspend")}>
                    Suspend Account
                  </Button>
                ) : (
                  <Button
                    kind="success"
                    disabled={busy}
                    onClick={() =>
                      run(() => api.post(`/admin/user/${id}/reactivate`), "Account reactivated")
                    }
                  >
                    Reactivate Account
                  </Button>
                )}
              </div>
            </Card>

            {user.suspension && (
              <div className="border border-red-500/20 bg-red-500/10 rounded-xl p-5 space-y-1.5">
                <h3 className="text-sm font-bold text-red-400">
                  Suspended on {formatDate(user.suspension.at)}
                </h3>
                <p className="text-xs text-gray-300">{user.suspension.reason}</p>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
              <Card title="Personal Information">
                <Info label="Full Name">{user.name}</Info>
                <Info label="Age">{user.age}</Info>
                <Info label="Country">{countryName(user.country)}</Info>
                <Info label="Region">{user.state}</Info>
                <Info label="City">{user.city}</Info>
                <Info label="Bio">{user.bio}</Info>
              </Card>

              <div className="space-y-4">
                <Card title={`Bionic Products (${user.devices.length})`}>
                  {user.devices.length === 0 && (
                    <p className="text-xs text-gray-500">
                      {user.interestedIn.length
                        ? `Looking for: ${user.interestedIn.map(capitalize).join(", ")}`
                        : "No bionic products added yet."}
                    </p>
                  )}
                  {user.devices.map((device) => (
                    <div
                      key={device._id}
                      className="bg-[#0D0E12]/80 border border-white/[0.06] rounded-xl p-4 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {device.product?.name ?? "Removed product"}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {[
                            device.product?.pioneer?.name ?? device.product?.manufacturerName,
                            categoryLabel(device.product?.category),
                            device.variant,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                      <StatusBadge
                        status={device.verification === "none" ? "unverified" : device.verification}
                        label={device.verification === "rejected" ? "Unsuccessful" : undefined}
                      />
                    </div>
                  ))}
                </Card>

                <Card title="Activity">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    {[
                      [user.postCount, "Posts"],
                      [user.synapsesCount, "Synapses"],
                      [user.syncsCount, "Syncs"],
                    ].map(([count, label]) => (
                      <div key={label} className="bg-[#0D0E12]/80 border border-white/[0.06] rounded-xl p-4">
                        <p className="text-xl font-bold text-[#FFC800]">{count}</p>
                        <p className="text-xs text-gray-400 mt-1">{label}</p>
                      </div>
                    ))}
                  </div>
                </Card>

                {user.history.length > 0 && (
                  <Card title="Admin History">
                    <ul className="divide-y divide-white/[0.04]">
                      {user.history.map((item) => (
                        <li key={item._id} className="py-2.5 text-xs">
                          <p className="text-gray-200 font-medium">
                            {capitalize(item.action)} by {item.admin?.name ?? "a former admin"}
                            <span className="text-gray-500 font-normal ml-2">
                              {formatDateTime(item.createdAt)}
                            </span>
                          </p>
                          {item.reason && <p className="text-gray-400 mt-0.5">{item.reason}</p>}
                        </li>
                      ))}
                    </ul>
                  </Card>
                )}
              </div>
            </div>

            {dialog === "edit" && <UserEditModal id={id} onClose={() => setDialog(null)} />}
            {dialog === "suspend" && (
              <ConfirmModal
                title="Suspend Account"
                text={`${user.name} will be signed out at once and can't sign in until reactivated. Their profile and posts are hidden from other members.`}
                reason="Reason for suspension"
                submit="Suspend Account"
                busy={busy}
                onClose={() => setDialog(null)}
                onConfirm={(reason) =>
                  run(() => api.post(`/admin/user/${id}/suspend`, { reason }), "Account suspended")
                }
              />
            )}
          </>
        )}
      </Loaded>
    </div>
  );
}
