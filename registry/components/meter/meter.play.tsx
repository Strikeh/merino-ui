"use client";

import { Meter, type MeterTone } from "./meter";

type Values = Record<string, string | number | boolean>;

const LABEL = "Storage used";

/** The one meter the settings panel changes. */
export function Play({ values }: { values: Values }) {
  return (
    <div className="w-full max-w-sm">
      <Meter
        label={LABEL}
        value={Number(values.value)}
        tone={values.tone as MeterTone}
        size={values.size as "sm" | "md" | "lg"}
        showValue={values.showValue === true}
      />
    </div>
  );
}

export function snippet() {
  return { props: [`label="${LABEL}"`] };
}
