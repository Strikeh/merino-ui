import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createPortal } from "react-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarLink,
  ToolbarSeparator,
  ToolbarToggle,
  type ToolbarProps,
} from "./toolbar";

function Formatting(props: Partial<ToolbarProps>) {
  return (
    <Toolbar aria-label="Text formatting" {...props}>
      <ToolbarButton>Undo</ToolbarButton>
      <ToolbarSeparator />
      <ToolbarGroup aria-label="Style">
        <ToolbarToggle>Bold</ToolbarToggle>
        <ToolbarToggle>Italic</ToolbarToggle>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarLink href="#guide">Style guide</ToolbarLink>
    </Toolbar>
  );
}

// Intent source: the button-family plan (toolbar): Base UI Toolbar, inline or floating look,
// button, toggle, group, separator and link parts, one Tab stop with arrows.
describeContract({
  slot: "toolbar",
  render: (props) => (
    <Toolbar aria-label="Text formatting" {...props}>
      <ToolbarButton>Undo</ToolbarButton>
    </Toolbar>
  ),
});

describe("interaction", () => {
  it("is a toolbar named by its aria-label", () => {
    render(<Formatting />);
    expect(screen.getByRole("toolbar", { name: "Text formatting" })).toBeTruthy();
  });

  it("defaults to the inline look and takes the floating look", () => {
    const { rerender } = render(<Formatting />);
    expect(screen.getByRole("toolbar").dataset["look"]).toBe("inline");
    rerender(<Formatting look="floating" />);
    expect(screen.getByRole("toolbar").dataset["look"]).toBe("floating");
  });

  it("runs a button's handler once per press", async () => {
    const onClick = vi.fn();
    render(
      <Toolbar aria-label="Actions">
        <ToolbarButton onClick={onClick}>Undo</ToolbarButton>
      </Toolbar>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("flips a toggle's aria-pressed and keeps the toolbar item hooks", async () => {
    render(<Formatting />);
    const bold = screen.getByRole("button", { name: "Bold" });
    expect(bold.dataset["slot"]).toBe("toolbar-toggle");
    expect(bold.getAttribute("aria-pressed")).toBe("false");
    await userEvent.click(bold);
    expect(bold.getAttribute("aria-pressed")).toBe("true");
  });

  it("separates groups with a vertical separator in a horizontal toolbar", () => {
    render(<Formatting />);
    const separators = screen.getAllByRole("separator");
    expect(separators).toHaveLength(2);
    expect(separators[0]?.getAttribute("aria-orientation")).toBe("vertical");
  });

  it("names a group by its aria-label", () => {
    render(<Formatting />);
    expect(screen.getByRole("group", { name: "Style" })).toBeTruthy();
  });
});

describe("keyboard", () => {
  it("is one Tab stop: Tab enters on the first item and the next Tab leaves", async () => {
    render(
      <>
        <Formatting />
        <button type="button">After</button>
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Undo" }));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
  });

  it("moves with the arrow keys across buttons, toggles and the link, and loops at the ends", async () => {
    render(<Formatting />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Bold" }));
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Style guide" }));
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Undo" }));
    await userEvent.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Style guide" }));
  });
});

// jsdom has no layout or scrollIntoView, so these read which element the toolbar asks to scroll to;
// apps/playground/e2e/toolbar-focus.spec.ts reads where it ends up.
describe("scrolling to the focused item", () => {
  const scrolledTo: Array<string | null> = [];
  beforeEach(() => {
    scrolledTo.length = 0;
    Element.prototype.scrollIntoView = function (this: Element) {
      scrolledTo.push(this.textContent);
    };
  });
  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  });

  it("scrolls to the item that takes keyboard focus and still runs the caller's onFocus", async () => {
    const onFocus = vi.fn();
    render(<Formatting onFocus={onFocus} />);
    await userEvent.tab();
    expect(scrolledTo).toEqual(["Undo"]);
    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it("does not scroll to focus in a popup that an item rendered outside the toolbar", async () => {
    render(
      <Toolbar aria-label="Actions">
        <ToolbarButton>Share</ToolbarButton>
        {createPortal(<button type="button">Copy link</button>, document.body)}
      </Toolbar>,
    );
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Copy link" }));
    expect(scrolledTo).toEqual([]);
  });
});

describe("axe", () => {
  it("has no violations in either look", async () => {
    const { container } = render(
      <div>
        <Formatting />
        <Formatting look="floating" />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a toolbar item with no name, proving the check can fail", async () => {
    const { container } = render(
      <Toolbar aria-label="Actions">
        <ToolbarButton iconOnly>
          <svg aria-hidden="true" />
        </ToolbarButton>
      </Toolbar>,
    );
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
