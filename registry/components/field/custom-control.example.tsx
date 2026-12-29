import { Field, FieldControl } from "./field";

export function Example() {
  return (
    <div className="grid max-w-md gap-5">
      <Field
        label="Delivery date"
        description="We deliver on weekdays."
        error="Pick a date after today."
      >
        <FieldControl
          render={<input type="date" defaultValue="2026-12-01" />}
          className="h-(--merino-control-h-md) rounded-control border border-(--merino-control-edge) bg-(--merino-field-bg) px-(--merino-control-px-md) text-fg shadow-(--merino-field-shadow) data-invalid:border-danger data-invalid:[--merino-field-shadow:none] pointer-coarse:min-h-(--merino-hit-min)"
        />
      </Field>
    </div>
  );
}
