import "./skeleton-reveal.css";

export function Profile({ name, loading }: { name?: string; loading: boolean }) {
  return (
    <section aria-busy={loading} data-merino-reveal data-state={loading ? "loading" : "ready"}>
      <div data-part="placeholder" aria-hidden="true">
        Loading
      </div>
      <div data-part="content" inert={loading}>
        {name}
      </div>
    </section>
  );
}
