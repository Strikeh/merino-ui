"use client";

import { Button, type ButtonVariant } from "../button/button";
import { TooltipProvider, type TooltipSide } from "../tooltip/tooltip";
import { IconButton, type IconButtonProps } from "./icon-button";

type Values = Record<string, string | number | boolean>;

const LABEL = "Edit page";

function PencilIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m10.5 2.5 3 3L5 14H2v-3l8.5-8.5Z" />
    </svg>
  );
}

/** The one button the settings panel changes. */
export function Play({ values }: { values: Values }) {
  return (
    <TooltipProvider>
      <IconButton
        label={LABEL}
        variant={values.variant as ButtonVariant}
        size={values.size as IconButtonProps["size"]}
        tooltip={values.tooltip === true}
        tooltipSide={values.tooltipSide as TooltipSide}
        disabled={values.disabled === true}
      >
        <PencilIcon />
      </IconButton>
    </TooltipProvider>
  );
}

/** Each look as a small button of that look. */
export function Sample({ value }: { value: string | number }) {
  return (
    // A drawing, not a target: the touch height would overflow its tile.
    <Button
      variant={value as ButtonVariant}
      size="sm"
      className="h-6 px-1.5 text-ui-xs pointer-coarse:min-h-0"
    >
      Edit
    </Button>
  );
}

export function snippet(values: Values) {
  const look: [string, string][] =
    values.variant === "ghost" ? [] : [["variant", String(values.variant)]];
  return {
    children: "<PencilIcon />",
    composite: { variant: [["label", LABEL] as [string, string], ...look] },
  };
}
