"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  BackLink,
  Button,
  buttonClass,
  Card,
  ConfirmModal,
  Info,
  Loaded,
  StatusBadge,
} from "@/components/ui/kit";
import { api, useAction, useApi } from "@/lib/api";
import { categoryLabel, formatDate } from "@/lib/format";
import type { PioneerDetail, ProductDetail } from "@/types/api";

const WebLink = ({ url }: { url?: string }) =>
  url && /^https?:\/\//.test(url) ? (
    <a href={url} target="_blank" rel="noopener noreferrer" className="text-[#38BDF8] hover:underline">
      {url}
    </a>
  ) : (
    <>{url || "—"}</>
  );

type View = {
  name: string;
  kind: "Pioneer" | "Product";
  status: "pending" | "approved" | "rejected";
  by?: { name: string; email?: string } | null;
  date: string;
  editHref: string;
  fields: [string, React.ReactNode][];
};

// approves or rejects with the status word that kind of record uses
function Review({ path, view, approve, reject }: { path: string; view: View; approve: string; reject: string }) {
  const { busy, run } = useAction();
  const [rejecting, setRejecting] = useState(false);
  return (
    <div className="max-w-2xl space-y-4">
      <Card>
        <h2 className="text-base font-semibold text-white">{view.name}</h2>
        <p className="text-xs text-gray-400">
          {view.kind} submitted by {view.by?.name ?? "a deleted user"} on {formatDate(view.date)}
        </p>
      </Card>
      <Card title="Submission Details">
        <Info label={`${view.kind} Name`}>{view.name}</Info>
        {view.fields.map(([label, value]) => (
          <Info key={label} label={label}>
            {value}
          </Info>
        ))}
        <Info label="Submitted By">{[view.by?.name, view.by?.email].filter(Boolean).join(" · ")}</Info>
        {view.status === "pending" ? (
          <div className="flex gap-3 pt-2">
            <Button
              kind="primary"
              disabled={busy}
              onClick={() => run(() => api.patch(path, { status: approve }), "Submission approved")}
            >
              Approve Submission
            </Button>
            <Button kind="danger" disabled={busy} onClick={() => setRejecting(true)}>
              Reject Submission
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-3 pt-2 text-xs text-gray-400">
            Current Status: <StatusBadge status={view.status} />
            {view.status === "approved" && (
              <Link href={view.editHref} className={buttonClass("plain", true)}>
                Add details
              </Link>
            )}
          </div>
        )}
      </Card>
      {rejecting && (
        <ConfirmModal
          title="Reject Submission"
          text={`${view.name} will not appear in the app.`}
          submit="Reject Submission"
          busy={busy}
          onClose={() => setRejecting(false)}
          onConfirm={() => run(() => api.patch(path, { status: reject }), "Submission rejected")}
        />
      )}
    </div>
  );
}

function PioneerSubmission({ id }: { id: string }) {
  const path = `/admin/pioneer/${id}`;
  const query = useApi<PioneerDetail>(path);
  return (
    <Loaded query={query}>
      {(p) => (
        <Review
          path={path}
          approve="active"
          reject="delete"
          view={{
            name: p.name,
            kind: "Pioneer",
            status: p.status === "active" ? "approved" : p.status === "delete" ? "rejected" : "pending",
            by: p.pioneer?.submittedBy,
            date: p.createdAt,
            editHref: `/pioneers/${id}`,
            fields: [["Website", <WebLink key="web" url={p.pioneer?.website} />]],
          }}
        />
      )}
    </Loaded>
  );
}

function ProductSubmission({ id }: { id: string }) {
  const path = `/admin/product/${id}`;
  const query = useApi<ProductDetail>(path);
  return (
    <Loaded query={query}>
      {(p) => (
        <Review
          path={path}
          approve="approved"
          reject="rejected"
          view={{
            name: p.name,
            kind: "Product",
            status: p.status === "inactive" ? "approved" : p.status,
            by: p.submittedBy,
            date: p.createdAt,
            editHref: `/products/${id}`,
            fields: [
              ["Pioneer Name", p.pioneer?.name ?? p.manufacturerName],
              ["Product Type", categoryLabel(p.category)],
              ["Link", <WebLink key="web" url={p.specSheetUrl} />],
            ],
          }}
        />
      )}
    </Loaded>
  );
}

function Submission() {
  const { id } = useParams<{ id: string }>();
  const isProduct = useSearchParams().get("type") === "product";
  return (
    <div className="w-full space-y-4">
      <BackLink href={isProduct ? "/submissions?tab=products" : "/submissions"}>Back to Submissions</BackLink>
      {isProduct ? <ProductSubmission id={id} /> : <PioneerSubmission id={id} />}
    </div>
  );
}

export default function SubmissionPage() {
  return (
    <Suspense>
      <Submission />
    </Suspense>
  );
}
