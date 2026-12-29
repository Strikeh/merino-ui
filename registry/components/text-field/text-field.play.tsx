import { TextField } from "./text-field";

type Values = Record<string, string | number | boolean>;

const LABEL = "Email address";

export function Play({ values }: { values: Values }) {
  return (
    <div className="w-full max-w-xs">
      <TextField
        label={LABEL}
        type="email"
        placeholder="name@example.com"
        size={values.size as "sm" | "md" | "lg"}
        invalid={values.invalid === true}
      />
    </div>
  );
}

export function snippet() {
  return { props: [`label="${LABEL}"`] };
}
