"use client";

import { useState } from "react";
import { Combobox } from "./combobox";

const roles = [
  { value: "owner", label: "Owner" },
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" },
];

export function Example() {
  const [role, setRole] = useState<string | null>(null);
  return (
    <Combobox
      label="Role"
      options={roles}
      value={role}
      onValueChange={setRole}
      placeholder="Search roles"
      description="Owners can change billing."
      error={role === null ? "Choose a role to continue." : undefined}
      emptyMessage="No role matches your search."
      className="max-w-sm"
    />
  );
}
