"use client";

import { Button, type ButtonVariant } from "../button/button";
import { TooltipProvider } from "../tooltip/tooltip";
import { CopyButton, type CopyButtonProps } from "./copy-button";

type Values = Record<string, string | number | boolean>;

const CODE = "9d2f-7a41";

/** The one button the settings panel changes. */
export function Play({ values }: { values: Values }) {
  return (
    <TooltipProvider>
      <CopyButton
        value={CODE}
        variant={values.variant as ButtonVariant}
        size={values.size as CopyButtonProps["size"]}
        iconOnly={values.iconOnly === true}
      />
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
      Copy
    </Button>
  );
}

export function snippet(values: Values) {
  // The icon button is ghost when no look is given and the labelled one secondary.
  const unwritten = values.iconOnly === true ? "ghost" : "secondary";
  const look: [string, string][] =
    values.variant === unwritten ? [] : [["variant", String(values.variant)]];
  return { composite: { variant: [["value", CODE] as [string, string], ...look] } };
}
