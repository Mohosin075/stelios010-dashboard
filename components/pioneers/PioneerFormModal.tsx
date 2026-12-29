"use client";

import React, { useState } from "react";
import { Field, FileBox, filled, FormModal } from "@/components/ui/kit";
import { useCountries } from "@/components/ui/countries";
import { api, toForm, useAction } from "@/lib/api";
import type { PioneerDetail, PioneerRow } from "@/types/api";

const withHttps = (url: string) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

// creates a Pioneer, or edits `pioneer`
export function PioneerFormModal({
  pioneer,
  onClose,
}: {
  pioneer?: PioneerRow | PioneerDetail;
  onClose: () => void;
}) {
  const countries = useCountries();
  const { busy, run } = useAction();
  const [image, setImage] = useState<File[]>([]);
  const info = pioneer?.pioneer;

  const save = ({ country, website, email, warrantyMonths, verified, ...texts }: Record<string, string>) => {
    const data = {
      // an emptied text is saved as empty; a new profile leaves it out
      ...(pioneer ? texts : filled(texts)),
      ...(country && { country }),
      ...(website && { website: withHttps(website) }),
      ...(email && { email }),
      ...(warrantyMonths && { warrantyMonths: Number(warrantyMonths) }),
      isBadgeVerified: verified === "yes",
    };
    const body = toForm(data, { image });
    return run(
      () => (pioneer ? api.patch(`/admin/pioneer/${pioneer._id}`, body) : api.post("/admin/pioneer", body)),
      pioneer ? "Pioneer updated" : "Pioneer created",
    );
  };

  return (
    <FormModal
      title={pioneer ? `Edit Pioneer: ${pioneer.name}` : "New Pioneer"}
      submit={pioneer ? "Save Changes" : "Create Pioneer"}
      busy={busy}
      onClose={onClose}
      onSubmit={save}
    >
      <Field label="Company Name" name="name" required maxLength={100} defaultValue={pioneer?.name} />
      <Field label="Website" name="website" maxLength={300} placeholder="www.example.com" defaultValue={info?.website} />
      <Field label="Short Bio" name="description" rows={3} maxLength={2000} defaultValue={info?.description} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Country" name="country" options={countries} defaultValue={pioneer?.country ?? ""} />
        <Field label="Region" name="state" maxLength={100} defaultValue={pioneer?.state} />
        <Field label="City" name="city" maxLength={100} defaultValue={pioneer?.city} />
        <Field label="Address shown in the app" name="location" maxLength={150} defaultValue={info?.location} />
        <Field
          label="Warranty (months)"
          name="warrantyMonths"
          type="number"
          min={0}
          max={600}
          defaultValue={info?.warrantyMonths}
        />
        <Field
          label="Verification"
          name="verified"
          defaultValue={pioneer?.isBadgeVerified ? "yes" : "no"}
          options={[
            ["no", "Unverified"],
            ["yes", "Verified"],
          ]}
        />
      </div>
      {!pioneer?.email && (
        <Field
          label="Company Email"
          name="email"
          type="email"
          hint="Lets the company claim this profile with Forgot Password. It can't be changed here later."
        />
      )}
      <FileBox label="Upload logo" accept="image/jpeg,image/png" files={image} onFiles={setImage} />
    </FormModal>
  );
}
