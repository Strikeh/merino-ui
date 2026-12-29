import { Toggle, ToggleGroup, ToggleGroupItem } from "./toggle";

export function Controls() {
  return (
    <div className="flex items-center gap-3">
      <Toggle pressedLabel="Following">Follow</Toggle>
      <ToggleGroup aria-label="View" defaultValue={["list"]}>
        <ToggleGroupItem value="list">List</ToggleGroupItem>
        <ToggleGroupItem value="board">Board</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
