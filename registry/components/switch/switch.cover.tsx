import { Panel } from "../../covers/kit";
import { Switch } from "./switch";

export function Cover() {
  return (
    <Panel className="grid w-[272px] gap-4">
      <Switch label="Weekly summary" description="Every Monday at nine." defaultChecked />
      <Switch label="Product news" description="Once a month at most." />
    </Panel>
  );
}
