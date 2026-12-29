import { ToggleGroup, ToggleGroupItem } from "./toggle";

export function Example() {
  return (
    <ToggleGroup aria-label="Text style" multiple defaultValue={["bold"]}>
      <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
      <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
      <ToggleGroupItem value="underline">Underline</ToggleGroupItem>
    </ToggleGroup>
  );
}
