"use client";

import { Switch } from "./switch";

type Values = Record<string, string | number | boolean>;

const LABEL = "Email notifications";

export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  return (
    <Switch
      label={LABEL}
      checked={values.checked === true}
      disabled={values.disabled === true}
      onCheckedChange={(checked) => onChange("checked", checked)}
    />
  );
}

export function snippet() {
  return { props: [`label="${LABEL}"`] };
}
