"use client";

import { TimeField } from "./time-field";

type Values = Record<string, string | number | boolean>;

const LABEL = "Start time";

export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  return (
    <div className={`w-full max-w-xs ${values.open === true ? "pb-56" : ""}`}>
      <TimeField
        label={LABEL}
        locale="en-US"
        defaultValue="09:30"
        size={values.size as "sm" | "md" | "lg"}
        hourCycle={Number(values.hourCycle) === 12 ? 12 : 24}
        open={values.open === true}
        onOpenChange={(open) => onChange("open", open)}
        invalid={values.invalid === true}
        disabled={values.disabled === true}
      />
    </div>
  );
}

export function snippet() {
  return { props: [`label="${LABEL}"`] };
}
