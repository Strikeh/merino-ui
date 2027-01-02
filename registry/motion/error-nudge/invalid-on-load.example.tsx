import "./error-nudge.css";

export function Example() {
  return (
    <label className="flex max-w-xs flex-col gap-1 text-ui-sm">
      Email
      <input
        data-merino-nudge
        data-invalid="true"
        aria-invalid="true"
        defaultValue="not-an-email"
        className="h-8 rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-2 pointer-coarse:min-h-(--merino-hit-min)"
      />
    </label>
  );
}
