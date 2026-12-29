"use client";

import { Combobox } from "./combobox";

type Values = Record<string, string | number | boolean>;

const LABEL = "Country";

const countries = [
  { value: "be", label: "Belgium" },
  { value: "fr", label: "France" },
  { value: "nl", label: "Netherlands" },
  { value: "pt", label: "Portugal" },
];

export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  return (
    <div className={`w-full max-w-xs ${values.open === true ? "pb-48" : ""}`}>
      <Combobox
        label={LABEL}
        options={countries}
        defaultValue="be"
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
