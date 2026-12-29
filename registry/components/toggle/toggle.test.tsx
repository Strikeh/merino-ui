import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Toggle, ToggleGroup, ToggleGroupItem } from "./toggle";

// Intent source: the button-family plan (toggle): aria-pressed, single or multiple groups, arrow
// keys with looping focus, accent-subtle on state with a border, a label per state.
describeContract({ slot: "toggle", render: (props) => <Toggle {...props}>Follow</Toggle> });

function Alignment({
  multiple = false,
  onValueChange,
}: {
  multiple?: boolean;
  onValueChange?: (value: string[]) => void;
}) {
  return (
    <ToggleGroup aria-label="Text alignment" multiple={multiple} onValueChange={onValueChange}>
      <ToggleGroupItem value="left">Left</ToggleGroupItem>
      <ToggleGroupItem value="center">Center</ToggleGroupItem>
      <ToggleGroupItem value="right">Right</ToggleGroupItem>
    </ToggleGroup>
  );
}

describe("interaction", () => {
  it("flips aria-pressed on each press", async () => {
    render(<Toggle>Follow</Toggle>);
    const toggle = screen.getByRole("button", { name: "Follow" });
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    await userEvent.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    await userEvent.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
  });

  it("starts pressed with defaultPressed and reports changes", async () => {
    const onPressedChange = vi.fn();
    render(
      <Toggle defaultPressed onPressedChange={onPressedChange}>
        Follow
      </Toggle>,
    );
    const toggle = screen.getByRole("button", { name: "Follow" });
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    await userEvent.click(toggle);
    expect(onPressedChange).toHaveBeenCalledWith(false);
  });

  it("stays on the parent's value while controlled", async () => {
    render(<Toggle pressed={false}>Follow</Toggle>);
    const toggle = screen.getByRole("button", { name: "Follow" });
    await userEvent.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
  });

  it("shows the pressed label instead of the children while pressed", async () => {
    render(<Toggle pressedLabel="Following">Follow</Toggle>);
    await userEvent.click(screen.getByRole("button", { name: "Follow" }));
    expect(screen.getByRole("button", { name: "Following" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("marks the on state with an accent fill, accent text and a border", () => {
    render(<Toggle defaultPressed>Follow</Toggle>);
    const classes = screen.getByRole("button").className.split(/\s+/);
    expect(classes).toContain("data-pressed:bg-accent-subtle");
    expect(classes).toContain("data-pressed:text-accent-text");
    expect(classes).toContain("data-pressed:border-track-on");
  });

  it("keeps one item on in a single group and moves it with a press", async () => {
    const onValueChange = vi.fn();
    render(<Alignment onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Left" }));
    await userEvent.click(screen.getByRole("button", { name: "Right" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["right"]);
    expect(screen.getByRole("button", { name: "Left" }).getAttribute("aria-pressed")).toBe("false");
    expect(screen.getByRole("button", { name: "Right" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("lets several items stay on in a multiple group", async () => {
    const onValueChange = vi.fn();
    render(<Alignment multiple onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Left" }));
    await userEvent.click(screen.getByRole("button", { name: "Right" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["left", "right"]);
  });

  it("is a group named by its aria-label with a hairline between items", () => {
    render(<Alignment />);
    const group = screen.getByRole("group", { name: "Text alignment" });
    expect(group.querySelectorAll('[data-slot="toggle-group-divider"]')).toHaveLength(2);
  });

  it("works controlled in a group", async () => {
    function Controlled() {
      const [value, setValue] = useState(["center"]);
      return (
        <ToggleGroup aria-label="Align" value={value} onValueChange={setValue}>
          <ToggleGroupItem value="left">Left</ToggleGroupItem>
          <ToggleGroupItem value="center">Center</ToggleGroupItem>
        </ToggleGroup>
      );
    }
    render(<Controlled />);
    expect(screen.getByRole("button", { name: "Center" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    await userEvent.click(screen.getByRole("button", { name: "Left" }));
    expect(screen.getByRole("button", { name: "Left" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Center" }).getAttribute("aria-pressed")).toBe(
      "false",
    );
  });
});

describe("keyboard", () => {
  it("presses with Enter and with Space", async () => {
    const onPressedChange = vi.fn();
    render(<Toggle onPressedChange={onPressedChange}>Follow</Toggle>);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onPressedChange).toHaveBeenCalledTimes(2);
  });

  it("is one Tab stop in a group, with the arrow keys moving between items and looping at the ends", async () => {
    render(
      <>
        <Alignment />
        <button type="button">After</button>
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Left" }));
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Center" }));
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Left" }));
    await userEvent.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Right" }));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
  });

  it("is skipped by Tab when disabled", async () => {
    render(
      <>
        <Toggle disabled>First</Toggle>
        <Toggle>Second</Toggle>
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Second" }));
  });
});

describe("axe", () => {
  it("has no violations in any state", async () => {
    const { container } = render(
      <div>
        <Toggle>Follow</Toggle>
        <Toggle defaultPressed pressedLabel="Following">
          Follow
        </Toggle>
        <Toggle disabled>Unavailable</Toggle>
        <Toggle iconOnly aria-label="Bold">
          <svg aria-hidden="true" />
        </Toggle>
        <Alignment />
        <Alignment multiple />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags an icon-only toggle with no name, proving the check can fail", async () => {
    const { container } = render(
      <Toggle iconOnly>
        <svg aria-hidden="true" />
      </Toggle>,
    );
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
