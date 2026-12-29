import "./press.css";

export function Example() {
  return (
    <a
      href="#start"
      data-merino-press
      className="inline-flex h-8 items-center rounded-[7px] border border-border-control bg-surface px-3 text-ui-sm pointer-coarse:min-h-(--merino-hit-min)"
    >
      Get started
    </a>
  );
}
