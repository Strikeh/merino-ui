import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarToggle } from "./toolbar";

// The toolbar does not position itself: place it with your own layout or a popover over the selection.
export function Example() {
  return (
    <div className="relative min-h-24 rounded-card border border-hairline p-4 text-ui-base">
      <p>
        Select <mark className="bg-accent-subtle text-accent-text">this sentence</mark> to format
        it.
      </p>
      <div className="absolute start-4 top-14">
        <Toolbar aria-label="Selection actions" look="floating">
          <ToolbarButton>Comment</ToolbarButton>
          <ToolbarSeparator />
          <ToolbarToggle>Highlight</ToolbarToggle>
        </Toolbar>
      </div>
    </div>
  );
}
