import { Separator } from "./separator";

export function Example() {
  return (
    <div className="grid max-w-xs gap-4 text-ui-base text-fg">
      <button
        type="button"
        className="h-9 rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
      >
        Continue with Google
      </button>
      <Separator label="or continue with email" />
      <input
        aria-label="Email address"
        type="email"
        placeholder="you@example.com"
        className="h-9 rounded-button border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-3 pointer-coarse:min-h-(--merino-hit-min)"
      />
    </div>
  );
}
