import { NumberField } from "./number-field";

type Values = Record<string, string | number | boolean>;

const LABEL = "Seats";

export function Play({ values }: { values: Values }) {
  return (
    <div className="w-full max-w-60">
      <NumberField
        label={LABEL}
        size={values.size as "sm" | "md" | "lg"}
        defaultValue={12}
        min={1}
        invalid={values.invalid === true}
      />
    </div>
  );
}

export function snippet() {
  return { props: [`label="${LABEL}"`] };
}
