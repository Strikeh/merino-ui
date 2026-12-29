import { Panel } from "../../covers/kit";
import { ThemeToggle } from "./theme-toggle";

export const coverWidth = 384;

export function Cover() {
  return (
    <Panel className="rounded-[12px] p-2">
      <ThemeToggle defaultValue="system" storageKey={null} target={null} />
    </Panel>
  );
}
