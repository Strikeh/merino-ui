"use client";

import { Badge, type BadgeSize, type BadgeTone, type BadgeVariant } from "./badge";

type Values = Record<string, string | number | boolean>;

const LABEL = "Published";

/** The one badge the settings panel changes. */
export function Play({ values }: { values: Values }) {
  return (
    <Badge
      tone={values.tone as BadgeTone}
      variant={values.variant as BadgeVariant}
      size={values.size as BadgeSize}
      dot={values.dot === true}
    >
      {LABEL}
    </Badge>
  );
}

export function Sample({ value }: { value: string | number }) {
  return (
    <Badge variant={value as BadgeVariant} tone="accent">
      Badge
    </Badge>
  );
}

export function snippet() {
  return { children: LABEL };
}
