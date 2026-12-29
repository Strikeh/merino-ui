import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarLink,
  ToolbarSeparator,
  ToolbarToggle,
} from "./toolbar";

export function Demo() {
  return (
    <div className="flex flex-col items-start gap-8">
      {/* Two toolbars, because one with all of these items is wider than a phone; there they stack. */}
      <div className="flex flex-wrap gap-2">
        <Toolbar aria-label="Document">
          <ToolbarGroup aria-label="History">
            <ToolbarButton>Undo</ToolbarButton>
            <ToolbarButton>Redo</ToolbarButton>
          </ToolbarGroup>
          <ToolbarSeparator />
          <ToolbarLink href="#style-guide">Style guide</ToolbarLink>
        </Toolbar>
        <Toolbar aria-label="Text formatting">
          <ToolbarToggle defaultPressed>Bold</ToolbarToggle>
          <ToolbarToggle>Italic</ToolbarToggle>
          <ToolbarToggle>Underline</ToolbarToggle>
        </Toolbar>
      </div>
      <Toolbar aria-label="Selection actions" look="floating">
        <ToolbarButton>Comment</ToolbarButton>
        <ToolbarButton>Link</ToolbarButton>
        <ToolbarSeparator />
        <ToolbarToggle>Highlight</ToolbarToggle>
      </Toolbar>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="toolbar"][data-look="inline"]',
  hook: "--merino-fill",
  property: "background-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="toolbar-button"]' },
  { press: "ArrowRight", expectFocus: '[data-slot="toolbar-button"]:nth-of-type(2)' },
  { press: "ArrowRight", expectFocus: '[data-slot="toolbar-link"]' },
  { press: "Tab", expectFocus: '[data-slot="toolbar-toggle"]' },
  { press: "ArrowRight", expectFocus: '[data-slot="toolbar-toggle"]:nth-of-type(2)' },
];
