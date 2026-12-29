"use client";

import { Select } from "./select";

type Values = Record<string, string | number | boolean>;

const LABEL = "Role";

const roles = [
  { value: "owner", label: "Owner" },
  { value: "admin", label: "Admin" },
  { value: "editor", label: "Editor" },
];

export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  return (
    <div className={`w-full max-w-xs ${values.open === true ? "pb-40" : ""}`}>
      <Select
        label={LABEL}
        options={roles}
        defaultValue="editor"
        size={values.size as "sm" | "md" | "lg"}
        open={values.open === true}
        onOpenChange={(open) => onChange("open", open)}
        invalid={values.invalid === true}
        disabled={values.disabled === true}
      />
    </div>
  );
}

export function snippet() {
  return { props: [`label="${LABEL}"`, "options={options}"] };
}
