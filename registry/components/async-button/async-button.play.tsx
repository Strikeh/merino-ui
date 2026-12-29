"use client";

import { Button, type ButtonVariant } from "../button/button";
import { AsyncButton, type AsyncButtonProps } from "./async-button";

type Values = Record<string, string | number | boolean>;

const save = () => new Promise<void>((resolve) => setTimeout(resolve, 1200));

/** The one button the settings panel changes. */
export function Play({ values }: { values: Values }) {
  return (
    <AsyncButton
      variant={values.variant as ButtonVariant}
      size={values.size as AsyncButtonProps["size"]}
      disabled={values.disabled === true}
      onAction={save}
      pendingLabel="Saving"
      successLabel="Saved"
    >
      Save changes
    </AsyncButton>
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
      Save
    </Button>
  );
}

export function snippet() {
  return { children: "Save changes", props: ["onAction={save}"] };
}
