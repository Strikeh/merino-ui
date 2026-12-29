import { Icon } from "../../covers/kit";
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator, ToolbarToggle } from "./toolbar";

export const coverWidth = 352;

export function Cover() {
  return (
    <Toolbar aria-label="Text" look="floating" size="md">
      <ToolbarGroup aria-label="Style">
        <ToolbarToggle defaultPressed iconOnly aria-label="Bold">
          <span className="font-bold">B</span>
        </ToolbarToggle>
        <ToolbarToggle iconOnly aria-label="Italic">
          <span className="font-serif italic">I</span>
        </ToolbarToggle>
        <ToolbarToggle iconOnly aria-label="Underline">
          <span className="underline underline-offset-2">U</span>
        </ToolbarToggle>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarButton iconOnly aria-label="Add a link">
        <Icon name="link" />
      </ToolbarButton>
      <ToolbarButton iconOnly aria-label="Add a picture">
        <Icon name="image" />
      </ToolbarButton>
      <ToolbarSeparator />
      <ToolbarButton>Comment</ToolbarButton>
    </Toolbar>
  );
}
