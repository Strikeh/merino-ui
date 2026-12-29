"use client";

import { Progress, type ProgressShape, type ProgressTone } from "./progress";

type Values = Record<string, string | number | boolean>;

const LABEL = "Uploading report";
const VALUE = 64;

/** The one progress bar or ring the settings panel changes. */
export function Play({ values }: { values: Values }) {
  const shape = values.shape as ProgressShape;
  return (
    // A bar fills its column; a ring is as wide as it is.
    <div className={shape === "bar" ? "w-full max-w-sm" : undefined}>
      <Progress
        label={LABEL}
        value={VALUE}
        shape={shape}
        tone={values.tone as ProgressTone}
        size={values.size as "sm" | "md" | "lg"}
        showValue={values.showValue === true}
      />
    </div>
  );
}

export function snippet() {
  return { props: [`label="${LABEL}"`, `value={${VALUE}}`] };
}
