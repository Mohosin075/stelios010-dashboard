"use client";

import React, { useState } from "react";
import { Avatar, Button, Card, Field, FileBox, formValues, Loaded } from "@/components/ui/kit";
import { api, authCall, toForm, useAction, useApi } from "@/lib/api";
import type { Person } from "@/types/api";

function ProfileForm({ admin }: { admin: Person }) {
  const { busy, run } = useAction();
  const [image, setImage] = useState<File[]>([]);
  return (
    <Card title="Admin Account">
      <div className="flex items-center gap-4">
        <Avatar key={admin.image} name={admin.name} image={admin.image} size="lg" />
        <div>
          <p className="text-sm font-bold text-white">{admin.name}</p>
          <p className="text-xs text-gray-500">{admin.email}</p>
        </div>
      </div>
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const { name } = formValues(e.currentTarget);
          if (await run(() => api.patch("/user/profile", toForm({ name }, { image })), "Profile updated")) {
            setImage([]);
          }
        }}
      >
        <Field label="Name" name="name" required maxLength={100} defaultValue={admin.name} />
        <Field label="Email" value={admin.email ?? ""} disabled hint="The sign-in email can't be changed here" />
        <FileBox label="Upload photo" accept="image/jpeg,image/png" files={image} onFiles={setImage} />
        <div className="flex justify-end">
          <Button type="submit" disabled={busy}>
            Save Profile
          </Button>
        </div>
      </form>
    </Card>
  );
}

function PasswordForm() {
  const { busy, run } = useAction();
  return (
    <Card title="Security">
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          // passwords are sent exactly as typed
          const values = Object.fromEntries(new FormData(form));
          if (await run(() => authCall("password", values), "Password changed. Other devices were signed out")) {
            form.reset();
          }
        }}
      >
        <Field label="Current Password" name="currentPassword" type="password" required autoComplete="current-password" />
        <Field label="New Password" name="newPassword" type="password" required minLength={8} autoComplete="new-password" />
        <Field label="Confirm New Password" name="confirmPassword" type="password" required minLength={8} autoComplete="new-password" />
        <div className="flex justify-end">
          <Button type="submit" disabled={busy}>
            Change Password
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default function SettingsPage() {
  const query = useApi<Person>("/user/profile");
  return (
    <div className="max-w-xl space-y-4">
      <Loaded query={query}>{(admin) => <ProfileForm admin={admin} />}</Loaded>
      <PasswordForm />
    </div>
  );
}
