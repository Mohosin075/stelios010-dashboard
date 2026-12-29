"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { BackLink, Button, Card, ConfirmModal, Info, Loaded, Person, Photo, StatusBadge } from "@/components/ui/kit";
import { api, useAction, useApi } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { MeetupDetail } from "@/types/api";

export default function MeetupPage() {
  const { id } = useParams<{ id: string }>();
  const path = `/admin/meetup/${id}`;
  const query = useApi<MeetupDetail>(path);
  const { busy, run } = useAction();
  const [rejecting, setRejecting] = useState(false);
  return (
    <div className="w-full space-y-4">
      <BackLink href="/community?tab=meetups">Back to Meetups</BackLink>
      <Loaded query={query}>
        {(meet) => (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            <Card>
              {meet.cover && <Photo src={meet.cover} className="w-full h-48 rounded-xl" />}
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base font-semibold text-white">{meet.title}</h2>
                <StatusBadge status={meet.status} />
              </div>
              <Info label="When">
                {formatDateTime(meet.startAt)}
                {meet.endAt && ` – ${formatDateTime(meet.endAt)}`}
              </Info>
              <Info label="Venue">{meet.venue}</Info>
              <Info label="About">{meet.description}</Info>
              <div className="flex gap-3 pt-2">
                {meet.status !== "approved" && (
                  <Button
                    kind="primary"
                    disabled={busy}
                    onClick={() => run(() => api.patch(path, { status: "approved" }), "Meetup approved")}
                  >
                    Approve
                  </Button>
                )}
                {meet.status !== "rejected" && (
                  <Button kind="danger" disabled={busy} onClick={() => setRejecting(true)}>
                    {meet.status === "approved" ? "Remove from app" : "Reject"}
                  </Button>
                )}
              </div>
            </Card>
            <div className="space-y-4">
              <Card title="Host">
                <Person name={meet.host?.name} detail={meet.host?.email} image={meet.host?.image} />
              </Card>
              <Card title={`Participants (${meet.participantCount})`}>
                {meet.participants.length === 0 && <p className="text-xs text-gray-500">Nobody has joined yet.</p>}
                {meet.participants.map((person, i) => (
                  <Person key={person?._id ?? i} name={person?.name} image={person?.image} />
                ))}
              </Card>
            </div>
            {rejecting && (
              <ConfirmModal
                title={meet.status === "approved" ? "Remove Meetup" : "Reject Meetup"}
                text={`"${meet.title}" will not be shown to members. The host is told.`}
                submit={meet.status === "approved" ? "Remove" : "Reject"}
                busy={busy}
                onClose={() => setRejecting(false)}
                onConfirm={() => run(() => api.patch(path, { status: "rejected" }), "Meetup rejected")}
              />
            )}
          </div>
        )}
      </Loaded>
    </div>
  );
}
