import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Spinner } from "./spinner";

// Intent (feedback set: spinner, meter, banner, steps and upgrades): the async button's spinner as an item of its own, named for screen
// readers ("Loading invoices") and able to wait before it shows.

describeContract({
  slot: "spinner",
  composable: false,
  render: (props) => <Spinner label="Loading invoices" {...props} />,
});

afterEach(() => {
  vi.useRealTimers();
});

describe("interaction", () => {
  it("is a polite status region that reads its label when it has one", () => {
    render(<Spinner label="Loading invoices" />);
    const region = screen.getByRole("status");
    expect(region.textContent).toBe("Loading invoices");
    expect(region.hasAttribute("aria-hidden")).toBe(false);
  });

  it("is hidden decoration without a label", () => {
    const { container } = render(<Spinner />);
    const root = container.querySelector<HTMLElement>('[data-slot="spinner"]');
    expect(screen.queryByRole("status")).toBeNull();
    expect(root?.getAttribute("aria-hidden")).toBe("true");
  });

  it("keeps the label for screen readers only unless showLabel is set", () => {
    const { rerender } = render(<Spinner label="Loading invoices" />);
    const label = () => document.querySelector<HTMLElement>('[data-slot="spinner-label"]');
    expect(label()?.className).toBe("sr-only");
    rerender(<Spinner label="Loading invoices" showLabel />);
    expect(label()?.className).not.toContain("sr-only");
  });

  it("waits out its delay with the status region already in place, then shows the arc and label", () => {
    vi.useFakeTimers();
    render(<Spinner label="Loading invoices" delay={300} />);
    const region = screen.getByRole("status");
    expect(region.dataset["state"]).toBe("waiting");
    expect(region.textContent).toBe("");
    act(() => void vi.advanceTimersByTime(299));
    expect(document.querySelector('[data-slot="spinner-arc"]')).toBeNull();
    act(() => void vi.advanceTimersByTime(1));
    expect(document.querySelector('[data-slot="spinner-arc"]')).not.toBeNull();
    expect(region.dataset["state"]).toBe("visible");
    expect(region.textContent).toBe("Loading invoices");
  });

  it("exposes its size as a hook with md as the default", () => {
    const { container, rerender } = render(<Spinner />);
    const root = () => container.querySelector<HTMLElement>('[data-slot="spinner"]');
    expect(root()?.dataset["size"]).toBe("md");
    rerender(<Spinner size="lg" />);
    expect(root()?.dataset["size"]).toBe("lg");
  });
});

describe("keyboard", () => {
  it("is not a tab stop, because it only reports status", async () => {
    render(
      <>
        <button type="button">Before</button>
        <Spinner label="Loading invoices" />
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
  it("has no violations named, unnamed or waiting", async () => {
    const { container } = render(
      <div>
        <Spinner label="Loading invoices" showLabel />
        <Spinner />
        <Spinner label="Loading clients" delay={300} />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a spinner recast as an unnamed image, proving the check can fail", async () => {
    const { container } = render(<Spinner label="Loading invoices" role="img" />);
    expect((await axeViolations(container)).join()).toContain("role-img-alt");
  });
});
