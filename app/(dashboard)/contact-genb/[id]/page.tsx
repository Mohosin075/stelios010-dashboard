"use client";
/* eslint-disable @next/next/no-img-element -- private files, only this admin's session can load them */

import React from "react";
import { useParams } from "next/navigation";
import { BackLink, Badge, Button, buttonClass, Card, Loaded, StatusBadge } from "@/components/ui/kit";
import { api, useAction, useApi } from "@/lib/api";
import { capitalize, formatDateTime } from "@/lib/format";
import type { ContactMessage } from "@/types/api";

export default function ContactMessagePage() {
  const { id } = useParams<{ id: string }>();
  const path = `/admin/contact/${id}`;
  const query = useApi<ContactMessage>(path);
  const { busy, run } = useAction();
  return (
    <div className="w-full space-y-4">
      <BackLink href="/contact-genb">Back to Contact GENB</BackLink>
      <Loaded query={query}>
        {(message) => (
          <Card className="max-w-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-base font-semibold text-white">{message.user?.name ?? "Deleted user"}</h2>
                  <Badge tone="gold">{capitalize(message.type)}</Badge>
                </div>
                <p className="text-xs text-gray-400">{message.user?.email}</p>
                <p className="text-xs text-gray-500">{formatDateTime(message.createdAt)}</p>
              </div>
              <StatusBadge status={message.status} />
            </div>
            <div className="bg-[#0D0E12]/80 border border-white/[0.06] rounded-xl p-4 text-xs text-gray-200 leading-relaxed whitespace-pre-wrap break-words">
              {message.message}
            </div>
            {message.attachmentCount > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {Array.from({ length: message.attachmentCount }, (_, i) => {
                  const src = `/api/backend${path}/attachment/${i}`;
                  return (
                    <a key={i} href={src} target="_blank" rel="noopener noreferrer">
                      <img
                        src={src}
                        alt={`Attachment ${i + 1}`}
                        className="w-full aspect-square object-cover rounded-xl border border-white/[0.08]"
                      />
                    </a>
                  );
                })}
              </div>
            )}
            {message.resolvedBy && (
              <p className="text-xs text-gray-500">
                Resolved by {message.resolvedBy.name} on {formatDateTime(message.resolvedAt)}
              </p>
            )}
            <div className="flex gap-3 pt-1">
              {message.user?.email && (
                <a href={`mailto:${encodeURIComponent(message.user.email)}`} className={buttonClass("plain")}>
                  Reply by Email
                </a>
              )}
              {message.status === "resolved" ? (
                <Button
                  disabled={busy}
                  onClick={() => run(() => api.patch(path, { status: "read" }), "Marked as unresolved")}
                >
                  Mark Unresolved
                </Button>
              ) : (
                <Button
                  kind="primary"
                  disabled={busy}
                  onClick={() => run(() => api.patch(path, { status: "resolved" }), "Marked as resolved")}
                >
                  Mark Resolved
                </Button>
              )}
            </div>
          </Card>
        )}
      </Loaded>
    </div>
  );
}
