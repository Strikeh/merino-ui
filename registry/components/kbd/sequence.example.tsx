import { Kbd } from "./kbd";

const shortcuts = [
  { action: "Go to invoices", keys: ["G", "I"] },
  { action: "Go to clients", keys: ["G", "C"] },
  { action: "Go to settings", keys: ["G", "S"] },
];

export function Example() {
  return (
    <ul className="grid w-full max-w-xs gap-3 text-ui-sm text-fg">
      {shortcuts.map(({ action, keys }) => (
        <li key={action} className="flex items-center justify-between gap-4">
          <span>{action}</span>
          {/* Separate caps joined by "then": pressed one after the other, not together. */}
          <span className="flex items-center gap-1.5">
            <Kbd>{keys[0]}</Kbd>
            <span className="text-fg-muted">then</span>
            <Kbd>{keys[1]}</Kbd>
          </span>
        </li>
      ))}
    </ul>
  );
}
