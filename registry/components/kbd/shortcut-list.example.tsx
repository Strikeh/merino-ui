import { Kbd } from "./kbd";

const shortcuts = [
  { action: "Open the command menu", keys: ["Mod", "K"] },
  { action: "New invoice", keys: ["N"] },
  { action: "Save draft", keys: ["Mod", "S"] },
  { action: "Show all shortcuts", keys: ["Shift", "?"] },
];

export function Example() {
  return (
    <dl className="grid max-w-sm grid-cols-[1fr_auto] gap-x-6 gap-y-3 text-ui-sm text-fg">
      {shortcuts.map((shortcut) => (
        <div key={shortcut.action} className="contents">
          <dt>{shortcut.action}</dt>
          <dd className="justify-self-end">
            <Kbd keys={shortcut.keys} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
