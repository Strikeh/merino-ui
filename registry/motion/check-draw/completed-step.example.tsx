import "./check-draw.css";

export function Example() {
  return (
    <p className="flex items-center gap-2 text-ui-sm">
      <span data-merino-check data-state="on" aria-hidden="true">
        <span data-part="short" />
        <span data-part="long" />
      </span>
      Account created
    </p>
  );
}
