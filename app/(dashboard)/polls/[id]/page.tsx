"use client";

import React from "react";
import { useParams } from "next/navigation";
import { BackLink, Card, Loaded, StatusBadge } from "@/components/ui/kit";
import { useApi } from "@/lib/api";
import { AUDIENCES, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PollResult } from "@/types/api";

export default function PollResultsPage() {
  const { id } = useParams<{ id: string }>();
  const query = useApi<PollResult>(`/admin/poll/${id}`);
  return (
    <div className="w-full space-y-4">
      <BackLink href="/polls">Back to Polls</BackLink>
      <Loaded query={query}>
        {(poll) => {
          const most = Math.max(...poll.options.map((option) => option.votes));
          return (
            <div className="max-w-2xl space-y-4">
              <Card>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-base font-semibold text-white tracking-tight">{poll.question}</h2>
                    <p className="text-xs text-gray-400 mt-1.5">
                      Audience: {AUDIENCES[poll.audience ?? "all"]}
                      <span className="ml-3">
                        Total Responses: <span className="font-bold text-[#FFC800]">{poll.totalVotes}</span>
                      </span>
                    </p>
                    {(poll.startAt || poll.endAt) && (
                      <p className="text-xs text-gray-500 mt-1">
                        {poll.startAt && `From ${formatDateTime(poll.startAt)} `}
                        {poll.endAt && `Until ${formatDateTime(poll.endAt)}`}
                      </p>
                    )}
                  </div>
                  <StatusBadge status={poll.status} />
                </div>
                <div className="space-y-4 pt-1">
                  {poll.options.map((option) => (
                    <div key={option._id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-4 text-xs">
                        <span className="text-gray-300 font-medium">{option.label}</span>
                        <span className="text-gray-400 whitespace-nowrap">
                          {option.votes} vote{option.votes === 1 ? "" : "s"}
                          <span className="font-bold text-gray-200 ml-2">{option.percentage}%</span>
                        </span>
                      </div>
                      <div className="w-full h-2 bg-white/[0.04] rounded-full overflow-hidden">
                        <div
                          style={{ width: `${option.percentage}%` }}
                          className={cn(
                            "h-full rounded-full",
                            most > 0 && option.votes === most ? "bg-[#FFC800]" : "bg-white/20",
                          )}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
              <Card title="Audience Breakdown">
                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      ["Active Users", poll.breakdown.active, "text-[#10B981]"],
                      ["Future Users", poll.breakdown.future, "text-[#818CF8]"],
                      ["Pioneers", poll.breakdown.pioneer, "text-[#FFC800]"],
                    ] as const
                  ).map(([label, count, color]) => (
                    <div key={label} className="bg-[#0D0E12]/80 border border-white/[0.06] rounded-xl p-4 text-center">
                      <p className={cn("text-2xl font-bold", color)}>{count}</p>
                      <p className="text-xs text-gray-400 mt-1 font-medium">{label}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          );
        }}
      </Loaded>
    </div>
  );
}
