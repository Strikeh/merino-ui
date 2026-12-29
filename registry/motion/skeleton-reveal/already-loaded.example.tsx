import "./skeleton-reveal.css";

export function Example() {
  return (
    <section aria-label="Summary" data-merino-reveal data-state="ready" className="text-ui-sm">
      <div
        data-part="placeholder"
        aria-hidden="true"
        className="h-10 rounded-card bg-surface-active"
      />
      <p data-part="content">Everything is up to date.</p>
    </section>
  );
}
