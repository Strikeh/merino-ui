import { CodeField } from "./code-field";

type Values = Record<string, string | number | boolean>;

const LABEL = "Verification code";

export function Play({ values }: { values: Values }) {
  return (
    <CodeField
      className="w-fit"
      label={LABEL}
      size={values.size as "sm" | "md" | "lg"}
      length={Number(values.length)}
      mask={values.mask === true}
      invalid={values.invalid === true}
      defaultValue="482"
    />
  );
}

export function snippet() {
  return { props: [`label="${LABEL}"`] };
}
