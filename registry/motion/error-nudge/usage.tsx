import "./error-nudge.css";

export function CodeField({ invalid, attempts }: { invalid: boolean; attempts: number }) {
  return (
    <input
      aria-label="Code"
      aria-invalid={invalid}
      data-merino-nudge
      data-invalid={invalid ? "true" : undefined}
      data-nudge-alt={invalid && attempts % 2 === 0 ? "" : undefined}
    />
  );
}
