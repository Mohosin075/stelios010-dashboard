"use client";

import React from "react";
import { Field, FormModal, Loading, Modal, Problem } from "@/components/ui/kit";
import { useCountries } from "@/components/ui/countries";
import { api, useAction, useApi } from "@/lib/api";
import type { UserDetail } from "@/types/api";

// email, profile type and verification are the member's own or follow a review
export function UserEditModal({ id, onClose }: { id: string; onClose: () => void }) {
  const { data: user, error, reload } = useApi<UserDetail>(`/admin/user/${id}`);
  const countries = useCountries();
  const { busy, run } = useAction();

  if (!user) {
    return (
      <Modal title="Manage User" onClose={onClose}>
        {error ? <Problem message={error} onRetry={reload} /> : <Loading />}
      </Modal>
    );
  }
  return (
    <FormModal
      title={`Manage User: ${user.name}`}
      submit="Save Changes"
      busy={busy}
      onClose={onClose}
      onSubmit={({ country, ...values }) =>
        run(
          () => api.patch(`/admin/user/${id}`, { ...values, ...(country && { country }) }),
          "User updated",
        )
      }
    >
      <Field label="Full Name" name="name" required maxLength={100} defaultValue={user.name} />
      <Field label="Email Address" disabled value={user.email ?? ""} hint="Only the member can change it" />
      <Field label="Country" name="country" defaultValue={user.country ?? ""} options={countries} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Region" name="state" maxLength={100} defaultValue={user.state ?? ""} />
        <Field label="City" name="city" maxLength={100} defaultValue={user.city ?? ""} />
      </div>
      <Field label="Bio" name="bio" rows={4} maxLength={1500} defaultValue={user.bio ?? ""} />
    </FormModal>
  );
}
