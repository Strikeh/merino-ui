import { Field, FieldControl } from "./field";

type Values = Record<string, string | number | boolean>;

const LABEL = "Account id";

export function Play({ values }: { values: Values }) {
  return (
    <Field
      label={LABEL}
      description="Shown on your invoices."
      required={values.required === true}
      invalid={values.invalid === true}
      disabled={values.disabled === true}
      className="w-full max-w-xs"
    >
      <FieldControl
        render={<input defaultValue="A-1042" required={values.required === true} />}
        className="h-(--merino-control-h-md) rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) px-(--merino-control-px-md) text-fg shadow-(--merino-field-shadow) data-disabled:border-(--merino-control-edge) data-disabled:bg-fill data-disabled:text-fg-disabled data-invalid:border-(--merino-danger-mark,var(--merino-danger)) pointer-coarse:min-h-(--merino-hit-min)"
      />
    </Field>
  );
}

export function snippet() {
  return { children: "…", props: [`label="${LABEL}"`] };
}
