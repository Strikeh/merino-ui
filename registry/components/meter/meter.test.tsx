import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Meter } from "./meter";

// Intent (feedback set: spinner, meter, banner, steps and upgrades): a Base UI meter with a label, value text such as "7.2 of 10 GB"
// and optional segments.

describeContract({
  slot: "meter",
  composable: false,
  render: (props) => <Meter aria-label="Storage" value={40} {...props} />,
});

const storage = [
  { label: "Files", value: 4.8, valueText: "4.8 GB" },
  { label: "Photos", value: 1.6, valueText: "1.6 GB" },
  { label: "Backups", value: 0.8, valueText: "0.8 GB" },
];

describe("interaction", () => {
  it("reports its level and value text to assistive technology and shows the text", () => {
    render(<Meter label="Storage" value={7.2} max={10} valueText="7.2 of 10 GB" />);
    const meter = screen.getByRole("meter", { name: "Storage" });
    expect(meter.getAttribute("aria-valuenow")).toBe("7.2");
    expect(meter.getAttribute("aria-valuemax")).toBe("10");
    expect(meter.getAttribute("aria-valuetext")).toBe("7.2 of 10 GB");
    expect(document.querySelector('[data-slot="meter-value"]')?.textContent).toBe("7.2 of 10 GB");
    const fill = document.querySelector<HTMLElement>('[data-slot="meter-indicator"]');
    expect(fill?.style.width).toBe("72%");
  });

  it("splits the bar into segments whose sum is the value, with a legend in text", () => {
    render(<Meter label="Storage" max={10} valueText="7.2 of 10 GB" segments={storage} />);
    const meter = screen.getByRole("meter", { name: "Storage" });
    expect(meter.getAttribute("aria-valuenow")).toBe("7.2");
    const widths = [...document.querySelectorAll<HTMLElement>('[data-slot="meter-segment"]')].map(
      (segment) => segment.style.width,
    );
    expect(widths).toEqual(["48%", "16%", "8%"]);
    const tones = [...document.querySelectorAll<HTMLElement>('[data-slot="meter-segment"]')].map(
      (segment) => segment.dataset["tone"],
    );
    expect(tones).toEqual(["accent", "info", "warning"]);
    const legend = screen.getByRole("list");
    expect(legend.textContent).toBe("Files4.8 GBPhotos1.6 GBBackups0.8 GB");
    expect(document.querySelector('[data-slot="meter-indicator"]')).toBeNull();
  });

  it("shows a formatted percentage only when asked and no value text is given", () => {
    const { rerender } = render(<Meter label="API calls" value={42} />);
    expect(document.querySelector('[data-slot="meter-value"]')).toBeNull();
    rerender(<Meter label="API calls" value={42} showValue />);
    expect(document.querySelector('[data-slot="meter-value"]')?.textContent).toBe("42%");
  });

  // The Hebrew value opens with a Latin unit, so going by the first letter would turn it. Escapes keep an
  // editor from showing it turned round.
  it("reads an English value from the left on any page and leaves a Hebrew one to the page", () => {
    const hebrew = "7.2 GB \u05de\u05ea\u05d5\u05da 10 GB";
    render(
      <>
        <Meter label="Storage" value={7.2} max={10} valueText="7.2 of 10 GB" />
        <Meter label="Hebrew" value={7.2} max={10} valueText={hebrew} />
      </>,
    );
    const isolated = "[dir], bdi";
    expect(screen.getByText("7.2 of 10 GB").closest(isolated)?.getAttribute("dir")).toBe("ltr");
    expect(screen.getByText(hebrew).closest(isolated)).toBeNull();
  });

  it("exposes size and tone as hooks with documented defaults", () => {
    const { rerender } = render(<Meter aria-label="Seats" value={6} />);
    const meter = screen.getByRole("meter");
    expect(meter.dataset["size"]).toBe("md");
    expect(meter.dataset["tone"]).toBe("accent");
    rerender(<Meter aria-label="Seats" value={9} size="lg" tone="warning" />);
    expect(meter.dataset["size"]).toBe("lg");
    expect(meter.dataset["tone"]).toBe("warning");
  });
});

describe("keyboard", () => {
  it("is not a tab stop, because it only shows a level", async () => {
    render(
      <>
        <button type="button">Before</button>
        <Meter label="Storage" max={10} segments={storage} />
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
  it("has no violations plain, with value text or with segments", async () => {
    const { container } = render(
      <div>
        <Meter label="Seats" value={9} max={10} valueText="9 of 10 seats" />
        <Meter label="API calls" value={42} showValue />
        <Meter label="Storage" max={10} valueText="7.2 of 10 GB" segments={storage} />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a meter without an accessible name, proving the check can fail", async () => {
    const { container } = render(<Meter value={40} />);
    expect((await axeViolations(container)).join()).toContain("aria-meter-name");
  });
});
