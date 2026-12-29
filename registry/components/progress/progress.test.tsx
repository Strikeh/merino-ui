import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Progress } from "./progress";

describeContract({
  slot: "progress",
  composable: false,
  render: (props) => <Progress aria-label="Upload" value={40} {...props} />,
});

describe("interaction", () => {
  it("reports a determinate value to assistive technology and fills that share of the track", () => {
    render(<Progress label="Uploading" value={64} />);
    const bar = screen.getByRole("progressbar", { name: "Uploading" });
    expect(bar.getAttribute("aria-valuenow")).toBe("64");
    expect(bar.getAttribute("aria-valuemin")).toBe("0");
    expect(bar.getAttribute("aria-valuemax")).toBe("100");
    const fill = bar.querySelector<HTMLElement>('[data-slot="progress-indicator"]');
    expect(fill?.style.width).toBe("64%");
  });

  it("scales the fill to a custom range", () => {
    render(<Progress aria-label="Step" value={3} min={0} max={4} />);
    const fill = document.querySelector<HTMLElement>('[data-slot="progress-indicator"]');
    expect(fill?.style.width).toBe("75%");
  });

  it("is indeterminate when value is null: no aria-valuenow and no value text", () => {
    render(<Progress label="Preparing" value={null} showValue />);
    const bar = screen.getByRole("progressbar", { name: "Preparing" });
    expect(bar.hasAttribute("aria-valuenow")).toBe(false);
    expect(bar.hasAttribute("data-indeterminate")).toBe(true);
    expect(document.querySelector('[data-slot="progress-value"]')).toBeNull();
  });

  it("shows the formatted value only when asked", () => {
    const { rerender } = render(<Progress label="Uploading" value={40} />);
    expect(document.querySelector('[data-slot="progress-value"]')).toBeNull();
    rerender(<Progress label="Uploading" value={40} showValue />);
    expect(document.querySelector('[data-slot="progress-value"]')?.textContent).toBe("40%");
  });

  it("exposes size and tone as hooks with documented defaults", () => {
    const { rerender } = render(<Progress aria-label="A" value={10} />);
    const bar = screen.getByRole("progressbar");
    expect(bar.dataset["size"]).toBe("md");
    expect(bar.dataset["tone"]).toBe("accent");
    rerender(<Progress aria-label="A" value={10} size="lg" tone="danger" />);
    expect(bar.dataset["size"]).toBe("lg");
    expect(bar.dataset["tone"]).toBe("danger");
  });

  it("marks completion when the value reaches max", () => {
    render(<Progress aria-label="Done" value={100} />);
    expect(screen.getByRole("progressbar").hasAttribute("data-complete")).toBe(true);
  });
});

describe("indeterminate slide", () => {
  // Intent (bug fix): the playground's stylesheet serves --merino-dur-slow as 220ms, but the docs
  // site's minified one serves it as .22s, which the slide read as 0 ms, so the bar never moved.
  // jsdom has no Element.animate and no custom-property inheritance, so the test supplies animate
  // and sets the token on the indicator itself.
  const animateBefore = Object.getOwnPropertyDescriptor(Element.prototype, "animate");
  const animate = vi.fn((_keyframes: Keyframe[], _options: KeyframeAnimationOptions) => ({
    cancel: () => {},
  }));
  let tokenStyle: HTMLStyleElement | undefined;

  beforeEach(() => {
    animate.mockClear();
    Object.defineProperty(Element.prototype, "animate", { value: animate, configurable: true });
  });

  afterEach(() => {
    tokenStyle?.remove();
    if (animateBefore) Object.defineProperty(Element.prototype, "animate", animateBefore);
    else Reflect.deleteProperty(Element.prototype, "animate");
  });

  it.each(["220ms", ".22s"])(
    "lasts six --merino-dur-slow lengths when the token reads %s",
    (token) => {
      tokenStyle = document.createElement("style");
      tokenStyle.textContent = `[data-slot="progress-indicator"] { --merino-dur-slow: ${token}; }`;
      document.head.append(tokenStyle);
      render(<Progress aria-label="Preparing" value={null} />);
      expect(animate).toHaveBeenCalledTimes(1);
      expect(animate.mock.calls[0]?.[1]).toMatchObject({ duration: 1320, iterations: Infinity });
    },
  );
});

describe("keyboard", () => {
  it("is not a tab stop, because it only reports status", async () => {
    render(
      <>
        <button type="button">Before</button>
        <Progress aria-label="Upload" value={40} />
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
  it("has no violations when determinate, indeterminate or complete", async () => {
    render(
      <div>
        <Progress label="Uploading" value={40} showValue />
        <Progress label="Preparing" value={null} />
        <Progress label="Finished" value={100} tone="success" />
      </div>,
    );
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("flags a bar without an accessible name, proving the check can fail", async () => {
    render(<Progress value={40} />);
    expect((await axeViolations(document.body)).join()).toContain("aria-progressbar-name");
  });
});

// Intent (feedback set: spinner, meter, banner, steps and upgrades): Progress gains a ring shape, shown at 64%; the bar stays the default.
describe("ring", () => {
  it("draws the value as the share of the ring's arc and keeps the progressbar role", () => {
    render(<Progress shape="ring" label="Uploading 3 files" value={64} showValue />);
    const bar = screen.getByRole("progressbar", { name: "Uploading 3 files" });
    expect(bar.dataset["shape"]).toBe("ring");
    expect(bar.getAttribute("aria-valuenow")).toBe("64");
    const arc = bar.querySelector('[data-slot="progress-indicator"]');
    expect(arc?.getAttribute("stroke-dashoffset")).toBe("36");
    expect(bar.querySelector('[data-slot="progress-value"]')?.textContent).toBe("64%");
  });

  it("scales the arc to a custom range", () => {
    render(<Progress shape="ring" aria-label="Files" value={1} min={0} max={4} />);
    const arc = document.querySelector('[data-slot="progress-indicator"]');
    expect(arc?.getAttribute("stroke-dashoffset")).toBe("75");
  });

  it("stays a bar by default", () => {
    render(<Progress aria-label="Upload" value={64} />);
    expect(screen.getByRole("progressbar").dataset["shape"]).toBe("bar");
  });

  it("is indeterminate with a null value: no aria-valuenow and no value text", () => {
    render(<Progress shape="ring" label="Preparing export" value={null} showValue />);
    const bar = screen.getByRole("progressbar", { name: "Preparing export" });
    expect(bar.hasAttribute("aria-valuenow")).toBe(false);
    expect(bar.querySelector('[data-slot="progress-value"]')).toBeNull();
  });

  it("has no axe violations as a ring", async () => {
    render(
      <div>
        <Progress shape="ring" label="Uploading" value={64} showValue />
        <Progress shape="ring" size="sm" aria-label="Preparing" value={null} />
      </div>,
    );
    expect(await axeViolations(document.body)).toEqual([]);
  });
});
