import { Field, FieldControl } from "./field";

export function Example() {
  return (
    <Field
      label="Workspace id"
      description="Contact support to change it."
      disabled
      className="w-full max-w-xs"
    >
      <FieldControl
        render={<input defaultValue="W-2048" />}
        className="h-(--merino-control-h-md) rounded-control border border-(--merino-control-edge) bg-fill px-(--merino-control-px-md) text-fg-disabled pointer-coarse:min-h-(--merino-hit-min)"
      />
    </Field>
  );
}
