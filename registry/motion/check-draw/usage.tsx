import "./check-draw.css";

export function Saved({ saved }: { saved: boolean }) {
  return (
    <p>
      <span data-merino-check data-state={saved ? "on" : "off"} aria-hidden="true">
        <span data-part="short" />
        <span data-part="long" />
      </span>
      {saved ? "Saved" : "Not saved"}
    </p>
  );
}
