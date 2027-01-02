import { Panel } from "../../covers/kit";
import { Kbd } from "./kbd";

const shortcuts = [
  { label: "Search", keys: ["Mod", "K"] },
  { label: "Undo", keys: ["Mod", "Z"] },
  { label: "Save", keys: ["Mod", "S"] },
];

export const coverWidth = 280;
export const drawingPart = '[data-slot="kbd-key"]';

export function Cover() {
  return (
    <Panel className="grid w-[200px] gap-2.5">
      {shortcuts.map(({ label, keys }) => (
        <div key={label} className="flex items-center justify-between font-medium">
          {label}
          <Kbd keys={keys} />
        </div>
      ))}
    </Panel>
  );
}
