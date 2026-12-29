"use client";

import { Checkbox } from "./checkbox";

type Values = Record<string, string | number | boolean>;

const LABEL = "Send me product updates";

export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  return (
    <Checkbox
      label={LABEL}
      checked={values.checked === true}
      indeterminate={values.indeterminate === true}
      invalid={values.invalid === true}
      disabled={values.disabled === true}
      onCheckedChange={(checked) => {
        onChange("checked", checked);
        // A press answers a mixed box, as it would in a list whose rows are then all set.
        onChange("indeterminate", false);
      }}
    />
  );
}

export function snippet() {
  return { props: [`label="${LABEL}"`] };
}
