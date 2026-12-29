"use client";

import type { ReactNode } from "react";
import { Button, type ButtonProps, type ButtonVariant } from "./button";

type Values = Record<string, string | number | boolean>;

const LABEL = "Review changes";

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  );
}

/** The one button the settings panel changes. */
export function Play({ values }: { values: Values }) {
  const iconOnly = values.icon === "only";
  const count = Number(values.count);
  return (
    <Button
      variant={values.variant as ButtonVariant}
      size={values.size as ButtonProps["size"]}
      loading={values.loading === true}
      disabled={values.disabled === true}
      {...(iconOnly ? { iconOnly, "aria-label": LABEL } : null)}
      {...(!iconOnly && count > 0
        ? { count, countTone: values.countTone as ButtonProps["countTone"] }
        : null)}
      {...(!iconOnly && typeof values.shortcut === "string" ? { shortcut: values.shortcut } : null)}
    >
      {values.icon === "before" || iconOnly ? <CheckIcon /> : null}
      {iconOnly ? null : LABEL}
      {values.icon === "after" ? <CheckIcon /> : null}
    </Button>
  );
}

/** Where the icon sits: a ring for the icon and a line for the text. */
const iconGlyphs: Record<string, ReactNode> = {
  none: <path d="M3 6h12" />,
  before: (
    <>
      <circle cx="3.5" cy="6" r="1.8" />
      <path d="M8.5 6H16" />
    </>
  ),
  after: (
    <>
      <path d="M2 6h7.5" />
      <circle cx="14.5" cy="6" r="1.8" />
    </>
  ),
  only: <circle cx="9" cy="6" r="1.8" />,
};

/** How the panel draws one choice of a setting; its control names the choice. */
export function Sample({ prop, value }: { prop: string; value: string | number }) {
  if (prop === "variant")
    return (
      // A drawing, not a target: the touch height would overflow its tile.
      <Button
        variant={value as ButtonVariant}
        size="sm"
        className="h-6 px-1.5 text-ui-xs pointer-coarse:min-h-0"
      >
        Button
      </Button>
    );
  return (
    <svg
      viewBox="0 0 18 12"
      className="h-3 w-4.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
    >
      {iconGlyphs[value]}
    </svg>
  );
}

/** The parts of the code line that the settings do not name: the label and the icon's props. */
export function snippet(values: Values) {
  const icon = "<CheckIcon />";
  if (values.icon === "only")
    return {
      children: icon,
      composite: {
        icon: [
          ["iconOnly", true],
          ["aria-label", LABEL],
        ] as [string, string | boolean][],
      },
    };
  const children =
    values.icon === "before"
      ? `${icon} ${LABEL}`
      : values.icon === "after"
        ? `${LABEL} ${icon}`
        : LABEL;
  return { children };
}
