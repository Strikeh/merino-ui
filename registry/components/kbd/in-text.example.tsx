import { Kbd } from "./kbd";

export function Example() {
  return (
    <p className="max-w-md text-ui-base leading-ui-body text-fg-muted">
      Press <Kbd>/</Kbd> anywhere to search, or <Kbd>Esc</Kbd> to close a panel. Select several rows
      by holding <Kbd keys="Shift" /> while you click.
    </p>
  );
}
