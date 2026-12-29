import { Field, FieldControl } from "./field";

const input =
  "h-(--merino-control-h-md) w-full rounded-control border border-(--merino-control-edge) bg-(--merino-field-bg) px-(--merino-control-px-md) text-fg shadow-(--merino-field-shadow) data-invalid:border-danger data-invalid:[--merino-field-shadow:none] pointer-coarse:min-h-(--merino-hit-min)";

export function Example() {
  return (
    <div className="w-full grid max-w-md gap-5">
      <Field label="Full name">
        <FieldControl required autoComplete="name" className={input} />
      </Field>
      <Field
        label={
          <>
            Company <span className="font-normal text-fg-muted">(optional)</span>
          </>
        }
        description="Printed on your invoices."
      >
        <FieldControl autoComplete="organization" className={input} />
      </Field>
    </div>
  );
}
