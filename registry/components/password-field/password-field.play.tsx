"use client";

import { PasswordField } from "./password-field";

type Values = Record<string, string | number | boolean>;

const LABEL = "New password";

export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  return (
    <div className="w-full max-w-xs">
      <PasswordField
        label={LABEL}
        size={values.size as "sm" | "md" | "lg"}
        strength={values.strength === true}
        revealed={values.revealed === true}
        onRevealedChange={(revealed) => onChange("revealed", revealed)}
        invalid={values.invalid === true}
        defaultValue="Sunflowerfield7"
      />
    </div>
  );
}

export function snippet() {
  return { props: [`label="${LABEL}"`] };
}
