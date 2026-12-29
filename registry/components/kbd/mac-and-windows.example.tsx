import { Kbd } from "./kbd";

const shortcuts = [
  { action: "Find a file", keys: "Mod P" },
  { action: "Replace in all files", keys: "Mod Shift H" },
  { action: "Move a line up", keys: "Alt ↑" },
  { action: "Switch tab", keys: "Ctrl Tab" },
];

/** A help page is read on one computer and used on another, so it names the keys of both. */
export function Example() {
  return (
    <table className="w-full max-w-md text-ui-sm text-fg">
      <thead className="text-fg-muted">
        <tr>
          <th scope="col" className="pb-2 text-start font-medium">
            Action
          </th>
          <th scope="col" className="pb-2 text-start font-medium">
            Mac
          </th>
          <th scope="col" className="pb-2 text-start font-medium">
            Windows
          </th>
        </tr>
      </thead>
      <tbody>
        {shortcuts.map(({ action, keys }) => (
          <tr key={action} className="border-t border-border-subtle">
            <th scope="row" className="py-2 pe-3 text-start font-normal">
              {action}
            </th>
            <td className="py-2 pe-3">
              <Kbd platform="mac" keys={keys} />
            </td>
            <td className="py-2">
              <Kbd platform="windows" keys={keys} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
