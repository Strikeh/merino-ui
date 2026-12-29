import { Icon, Panel } from "../../covers/kit";
import { Toggle, ToggleGroup, ToggleGroupItem } from "./toggle";

export const coverWidth = 304;

export function Cover() {
  return (
    <Panel className="flex items-center gap-2.5 p-3">
      <Toggle defaultPressed>
        <Icon name="star" />
        Follow
      </Toggle>
      <ToggleGroup aria-label="View" defaultValue={["list"]}>
        <ToggleGroupItem value="list">List</ToggleGroupItem>
        <ToggleGroupItem value="board">Board</ToggleGroupItem>
      </ToggleGroup>
    </Panel>
  );
}
