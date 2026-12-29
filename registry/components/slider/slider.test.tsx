import { DirectionProvider } from "@base-ui/react/direction-provider";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Slider } from "./slider";

describeContract({
  slot: "slider",
  composable: false,
  render: (props) => <Slider aria-label="Volume" defaultValue={30} {...props} />,
});

const thumbs = () => screen.getAllByRole("slider");

describe("interaction", () => {
  it("shows the label and the value, and names the thumb by the label", () => {
    render(<Slider label="Volume" showValue defaultValue={40} />);
    expect(screen.getByText("Volume")).toBeTruthy();
    expect(screen.getByText("40")).toBeTruthy();
    expect(screen.getByRole("slider", { name: "Volume" }).getAttribute("aria-valuenow")).toBe("40");
  });

  it("renders one named thumb per value for a range", () => {
    render(<Slider thumbLabels={["Minimum price", "Maximum price"]} defaultValue={[20, 80]} />);
    expect(thumbs().map((t) => t.getAttribute("aria-label"))).toEqual([
      "Minimum price",
      "Maximum price",
    ]);
    expect(thumbs().map((t) => t.getAttribute("aria-valuenow"))).toEqual(["20", "80"]);
  });

  it("reports a number for a single value and an array for a range", async () => {
    const single = vi.fn();
    const range = vi.fn();
    render(
      <>
        <Slider aria-label="One" defaultValue={10} onValueChange={single} />
        <Slider thumbLabels={["Low", "High"]} defaultValue={[10, 50]} onValueChange={range} />
      </>,
    );
    thumbs()[0]?.focus();
    await userEvent.keyboard("{ArrowRight}");
    thumbs()[1]?.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(single).toHaveBeenLastCalledWith(11);
    expect(range).toHaveBeenLastCalledWith([11, 50]);
  });

  it("follows the controlled value until the parent changes it", async () => {
    render(<Slider aria-label="Fixed" value={25} onValueChange={() => undefined} />);
    thumbs()[0]?.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(thumbs()[0]?.getAttribute("aria-valuenow")).toBe("25");
  });

  it("works controlled with state", async () => {
    function Controlled() {
      const [value, setValue] = useState<number | readonly number[]>(5);
      return <Slider aria-label="Level" value={value} onValueChange={setValue} />;
    }
    render(<Controlled />);
    thumbs()[0]?.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(thumbs()[0]?.getAttribute("aria-valuenow")).toBe("7");
  });

  it("exposes size and orientation as hooks", () => {
    const { container } = render(
      <Slider aria-label="Tall" size="lg" orientation="vertical" defaultValue={10} />,
    );
    const root = container.querySelector<HTMLElement>('[data-slot="slider"]');
    expect(root?.dataset["size"]).toBe("lg");
    expect(root?.getAttribute("data-orientation")).toBe("vertical");
  });
});

describe("keyboard", () => {
  it("moves by step with arrows and to the ends with Home and End", async () => {
    render(<Slider aria-label="Level" defaultValue={50} step={10} />);
    thumbs()[0]?.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(thumbs()[0]?.getAttribute("aria-valuenow")).toBe("60");
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(thumbs()[0]?.getAttribute("aria-valuenow")).toBe("40");
    await userEvent.keyboard("{End}");
    expect(thumbs()[0]?.getAttribute("aria-valuenow")).toBe("100");
    await userEvent.keyboard("{Home}");
    expect(thumbs()[0]?.getAttribute("aria-valuenow")).toBe("0");
  });

  it("tabs through the thumbs of a range in order", async () => {
    render(<Slider thumbLabels={["Low", "High"]} defaultValue={[10, 90]} />);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("slider", { name: "Low" }));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("slider", { name: "High" }));
  });

  it("skips a disabled slider and ignores keys", async () => {
    render(
      <>
        <Slider aria-label="Locked" disabled defaultValue={50} />
        <button type="button">After</button>
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
    expect(thumbs()[0]?.getAttribute("aria-valuenow")).toBe("50");
  });
});

// Intent: an app that already tells Base UI its direction keeps what that gives it, on a server too, where
// the slider cannot read the page. The browser tests in right-to-left.spec.ts cover a page that only sets dir.
describe("app with a right-to-left DirectionProvider", () => {
  const app = (
    <DirectionProvider direction="rtl">
      <Slider aria-label="Level" defaultValue={50} />
    </DirectionProvider>
  );

  it("raises the value with ArrowLeft and lowers it with ArrowRight", async () => {
    render(app);
    thumbs()[0]?.focus();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}");
    expect(thumbs()[0]?.getAttribute("aria-valuenow")).toBe("53");
    await userEvent.keyboard("{ArrowRight}");
    expect(thumbs()[0]?.getAttribute("aria-valuenow")).toBe("52");
  });

  it("puts the thumb in its right-to-left place in the server's page", () => {
    const page = document.createElement("div");
    page.innerHTML = renderToString(app);
    const thumb = page.querySelector<HTMLElement>('[data-slot="slider-thumb"]');
    expect(thumb?.getAttribute("style")).toContain("translate:50% -50%");
  });
});

describe("axe", () => {
  it("has no violations for single, range and disabled sliders", async () => {
    const { container } = render(
      <>
        <Slider label="Volume" showValue defaultValue={40} />
        <Slider thumbLabels={["Low", "High"]} defaultValue={[10, 90]} />
        <Slider aria-label="Locked" disabled defaultValue={50} />
      </>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a slider without a name, proving the check can fail", async () => {
    const { container } = render(<Slider defaultValue={40} />);
    expect((await axeViolations(container)).join()).toContain("label");
  });
});
