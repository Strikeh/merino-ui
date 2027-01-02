"use client";

import { Alert, AlertDescription, AlertTitle, type AlertTone, type AlertVariant } from "./alert";

type Values = Record<string, string | number | boolean>;

/** The one alert the settings panel changes. */
export function Play({ values }: { values: Values }) {
  return (
    <Alert
      tone={values.tone as AlertTone}
      variant={values.variant as AlertVariant}
      className="max-w-md"
    >
      <AlertTitle>Draft saved</AlertTitle>
      <AlertDescription>Your changes are stored on this device.</AlertDescription>
    </Alert>
  );
}

/** A look drawn small: the frame and fill that set the two apart. */
export function Sample({ value }: { value: string | number }) {
  return (
    <span
      className={`block h-6 w-14 rounded-control border ${
        value === "outline"
          ? "border-border-strong bg-surface"
          : "border-hairline bg-surface-active"
      }`}
    />
  );
}

export function snippet() {
  return { children: "…" };
}
