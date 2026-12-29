import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Separator } from "./separator";

describeContract({
  slot: "separator",
  render: (props) => <Separator {...props} />,
});

describe("interaction", () => {
  it("is a horizontal separator by default", () => {
    render(<Separator data-testid="line" />);
    const line = screen.getByTestId("line");
    expect(line.getAttribute("role")).toBe("separator");
    expect(line.getAttribute("aria-orientation")).toBe("horizontal");
    expect(line.className).toContain("h-px");
  });

  it("marks a vertical separator for assistive technology and draws a 1px column", () => {
    render(<Separator orientation="vertical" data-testid="line" />);
    const line = screen.getByTestId("line");
    expect(line.getAttribute("aria-orientation")).toBe("vertical");
    expect(line.className).toContain("w-px");
  });

  it("draws a line on each side of a label and names the separator after a text label", () => {
    const { container } = render(<Separator label="or continue with email" />);
    const root = screen.getByRole("separator");
    expect(root.getAttribute("aria-label")).toBe("or continue with email");
    expect(container.querySelectorAll('[data-slot="separator-line"]')).toHaveLength(2);
    expect(container.querySelector('[data-slot="separator-label"]')?.textContent).toBe(
      "or continue with email",
    );
  });

  it("keeps a caller aria-label over the label text", () => {
    render(<Separator label="or" aria-label="Other sign-in options" />);
    expect(screen.getByRole("separator").getAttribute("aria-label")).toBe("Other sign-in options");
  });

  it("ignores a label on a vertical separator", () => {
    const { container } = render(<Separator orientation="vertical" label="or" />);
    expect(container.querySelector('[data-slot="separator-label"]')).toBeNull();
  });
});

describe("keyboard", () => {
  it("is not a tab stop", async () => {
    render(
      <>
        <button type="button">Before</button>
        <Separator label="or" />
        <button type="button">After</button>
      </>,
    );
    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("After");
  });
});

describe("axe", () => {
  it("has no violations in each form", async () => {
    const { container } = render(
      <div>
        <Separator />
        <Separator orientation="vertical" />
        <Separator label="or continue with email" />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a separator composed onto an unnamed link, proving the check can fail", async () => {
    const { container } = render(<Separator render={<a href="/somewhere" />} />);
    expect((await axeViolations(container)).join()).toContain("link-name");
  });
});
