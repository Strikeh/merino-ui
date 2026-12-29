import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator, ToolbarToggle } from "./toolbar";

export function Formatting() {
  return (
    <Toolbar aria-label="Text formatting">
      <ToolbarButton>Undo</ToolbarButton>
      <ToolbarSeparator />
      <ToolbarGroup aria-label="Style">
        <ToolbarToggle>Bold</ToolbarToggle>
        <ToolbarToggle>Italic</ToolbarToggle>
      </ToolbarGroup>
    </Toolbar>
  );
}
