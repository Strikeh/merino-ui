import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Skeleton, SkeletonText } from "./skeleton";

describeContract({
  slot: "skeleton",
  composable: false,
  render: (props) => <Skeleton {...props} />,
});

describe("interaction", () => {
  it("defaults to an animated rect and reports the shape and animation as hooks", () => {
    const { container } = render(<Skeleton />);
    const block = container.querySelector<HTMLElement>('[data-slot="skeleton"]');
    expect(block?.dataset["shape"]).toBe("rect");
    expect(block?.dataset["animated"]).toBe("true");
  });

  it("stops animating when animated is false", () => {
    const { container } = render(<Skeleton shape="circle" animated={false} />);
    const block = container.querySelector<HTMLElement>('[data-slot="skeleton"]');
    expect(block?.dataset["shape"]).toBe("circle");
    expect(block?.dataset["animated"]).toBe("false");
  });

  it("renders the requested number of lines with a shorter last line", () => {
    const { container } = render(<SkeletonText lines={4} />);
    const lines = container.querySelectorAll<HTMLElement>('[data-slot="skeleton"]');
    expect(lines).toHaveLength(4);
    expect(lines[3]?.className).toContain("w-3/5");
    expect(lines[2]?.className).not.toContain("w-3/5");
  });

  it("keeps a single line full width", () => {
    const { container } = render(<SkeletonText lines={1} />);
    const lines = container.querySelectorAll<HTMLElement>('[data-slot="skeleton"]');
    expect(lines).toHaveLength(1);
    expect(lines[0]?.className).not.toContain("w-3/5");
  });

  it("hides the placeholder from assistive technology", () => {
    render(<Skeleton data-testid="block" />);
    expect(screen.getByTestId("block").getAttribute("aria-hidden")).toBe("true");
  });
});

describe("keyboard", () => {
  it("is not a tab stop, because it only holds a place", async () => {
    render(
      <>
        <button type="button">Before</button>
        <Skeleton />
        <button type="button">After</button>
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("Before");
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("After");
  });
});

describe("axe", () => {
  it("has no violations in a busy region", async () => {
    const { container } = render(
      <div aria-busy="true" aria-label="Loading profile" role="region">
        <Skeleton shape="circle" />
        <SkeletonText lines={2} />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags an unnamed control next to a skeleton, proving the check can fail", async () => {
    const { container } = render(
      <div aria-busy="true">
        <Skeleton />
        <button type="button" />
      </div>,
    );
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
