"use client";

import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "./collapsible";

type Values = Record<string, string | number | boolean>;

/** The one collapsible the settings panel changes. */
export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  return (
    <Collapsible
      className="w-full max-w-sm"
      open={values.open === true}
      onOpenChange={(open) => onChange("open", open)}
      disabled={values.disabled === true}
    >
      <CollapsibleTrigger>Advanced options</CollapsibleTrigger>
      <CollapsiblePanel>
        <p className="pt-2">
          Retry failed uploads three times and keep a copy of the original file.
        </p>
      </CollapsiblePanel>
    </Collapsible>
  );
}

export function snippet() {
  return { children: "…" };
}
