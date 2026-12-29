import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator, ToolbarToggle } from "./toolbar";

export function Example() {
  return (
    <Toolbar aria-label="Text formatting">
      <ToolbarButton>Undo</ToolbarButton>
      <ToolbarButton>Redo</ToolbarButton>
      <ToolbarSeparator />
      <ToolbarGroup aria-label="Style">
        <ToolbarToggle defaultPressed>Bold</ToolbarToggle>
        <ToolbarToggle>Italic</ToolbarToggle>
      </ToolbarGroup>
    </Toolbar>
  );
}
