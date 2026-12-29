import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Button } from "../button/button";
import { ButtonGroup, ButtonGroupText } from "./button-group";

// Intent source: the button-family plan (button-group): role group with a required aria-label,
// orientation, attached by default, ButtonGroupText, children keep their own looks.
describeContract({
  slot: "button-group",
  render: (props) => (
    <ButtonGroup aria-label="Time range" {...props}>
      <Button>Day</Button>
      <Button>Week</Button>
    </ButtonGroup>
  ),
});

function Range(props: Partial<React.ComponentProps<typeof ButtonGroup>>) {
  return (
    <ButtonGroup aria-label="Time range" {...props}>
      <Button>Day</Button>
      <Button variant="primary">Week</Button>
      <Button>Month</Button>
    </ButtonGroup>
  );
}

describe("interaction", () => {
  it("is a group named by its aria-label", () => {
    render(<Range />);
    expect(screen.getByRole("group", { name: "Time range" })).toBeTruthy();
  });

  it("is attached and horizontal by default, with a hairline between each pair of buttons", () => {
    render(<Range />);
    const group = screen.getByRole("group");
    expect(group.dataset["orientation"]).toBe("horizontal");
    expect(group.hasAttribute("data-attached")).toBe(true);
    const dividers = group.querySelectorAll('[data-slot="button-group-divider"]');
    expect(dividers).toHaveLength(2);
    expect([...dividers].every((d) => d.getAttribute("aria-hidden") === "true")).toBe(true);
  });

  it("draws no frame and no dividers when attached is false", () => {
    render(<Range attached={false} />);
    const group = screen.getByRole("group");
    expect(group.hasAttribute("data-attached")).toBe(false);
    expect(group.querySelectorAll('[data-slot="button-group-divider"]')).toHaveLength(0);
    expect(group.className.split(/\s+/)).toContain("gap-2");
  });

  it("stacks vertically and draws horizontal dividers", () => {
    render(<Range orientation="vertical" />);
    const group = screen.getByRole("group");
    expect(group.dataset["orientation"]).toBe("vertical");
    expect(group.className.split(/\s+/)).toContain("flex-col");
    expect(group.querySelector('[data-slot="button-group-divider"]')?.className).toContain("h-px");
  });

  it("keeps each child's own look", () => {
    render(<Range />);
    expect(screen.getByRole("button", { name: "Week" }).dataset["variant"]).toBe("primary");
    expect(screen.getByRole("button", { name: "Day" }).dataset["variant"]).toBe("secondary");
  });

  it("renders a text part in tabular figures between buttons", () => {
    render(
      <ButtonGroup aria-label="Pagination">
        <Button>Previous</Button>
        <ButtonGroupText>Page 3 of 12</ButtonGroupText>
        <Button>Next</Button>
      </ButtonGroup>,
    );
    const text = screen.getByText("Page 3 of 12");
    expect(text.dataset["slot"]).toBe("button-group-text");
    expect(text.className.split(/\s+/)).toContain("tabular-nums");
  });

  it("calls only the pressed button's handler", async () => {
    const onWeek = vi.fn();
    const onDay = vi.fn();
    render(
      <ButtonGroup aria-label="Time range">
        <Button onClick={onDay}>Day</Button>
        <Button onClick={onWeek}>Week</Button>
      </ButtonGroup>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Week" }));
    expect(onWeek).toHaveBeenCalledTimes(1);
    expect(onDay).not.toHaveBeenCalled();
  });
});

describe("keyboard", () => {
  it("moves focus through each button with Tab and skips a disabled one", async () => {
    render(
      <ButtonGroup aria-label="Time range">
        <Button>Day</Button>
        <Button disabled>Week</Button>
        <Button>Month</Button>
      </ButtonGroup>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Day" }));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Month" }));
  });
});

describe("axe", () => {
  it("has no violations in an attached, a detached and a vertical group", async () => {
    const { container } = render(
      <div>
        <Range />
        <Range attached={false} />
        <Range orientation="vertical" />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a group of unnamed icon buttons, proving the check can fail", async () => {
    const { container } = render(
      <ButtonGroup aria-label="Zoom">
        <Button iconOnly>
          <svg aria-hidden="true" />
        </Button>
      </ButtonGroup>,
    );
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
