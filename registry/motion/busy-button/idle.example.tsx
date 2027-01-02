import "./busy-button.css";

export function Example() {
  return (
    <button
      type="button"
      data-merino-busy
      className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm pointer-coarse:min-h-(--merino-hit-min)"
    >
      <span data-part="label">Publish</span>
      <span data-part="dots" aria-hidden="true">
        <span data-part="dot" />
        <span data-part="dot" />
        <span data-part="dot" />
      </span>
    </button>
  );
}
