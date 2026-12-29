"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar, Button, buttonClass, Card, Loaded } from "@/components/ui/kit";
import { authCall, useAction, useApi } from "@/lib/api";
import type { Person } from "@/types/api";

export default function AdminProfilePage() {
  const router = useRouter();
  const query = useApi<Person>("/user/profile");
  const { busy, run } = useAction();
  return (
    <Loaded query={query}>
      {(admin) => (
        <Card className="max-w-md flex flex-col items-center text-center">
          <Avatar name={admin.name} image={admin.image} size="lg" />
          <div className="space-y-1">
            <h2 className="text-base font-bold text-white">{admin.name}</h2>
            <p className="text-xs text-gray-500">{admin.email}</p>
          </div>
          <div className="w-full flex flex-col gap-3 pt-2">
            <Link href="/settings" className={buttonClass()}>
              Edit Profile or Password
            </Link>
            <Button
              kind="danger"
              disabled={busy}
              onClick={async () => {
                if (await run(() => authCall("logout"))) router.push("/login");
              }}
            >
              Log Out
            </Button>
          </div>
        </Card>
      )}
    </Loaded>
  );
}
