import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { ResizablePanel, ResizablePanels, type ResizablePanelsProps } from "./resizable-panels";

function Example(props: ResizablePanelsProps) {
  return (
    <ResizablePanels {...props}>
      <ResizablePanel label="Files" minSize={20}>
        Files
      </ResizablePanel>
      <ResizablePanel label="Editor" minSize={20}>
        Editor
      </ResizablePanel>
      <ResizablePanel label="Preview" minSize={20}>
        Preview
      </ResizablePanel>
    </ResizablePanels>
  );
}

const handles = () => screen.getAllByRole("slider");
const values = () => handles().map((handle) => Number(handle.getAttribute("aria-valuenow")));
const basis = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('[data-slot="resizable-panel"]')).map(
    (panel) => panel.style.flexBasis,
  );

describeContract({
  slot: "resizable-panels",
  render: (props) => <Example {...props} />,
});

describe("interaction", () => {
  it("splits equally by default and puts a handle between each pair of panels", () => {
    const { container } = render(<Example />);
    expect(basis(container)).toEqual(["33.33%", "33.33%", "33.33%"]);
    expect(handles()).toHaveLength(2);
  });

  it("starts from defaultSizes, with each handle at the edge of its panel", () => {
    const { container } = render(<Example defaultSizes={[20, 50, 30]} />);
    expect(basis(container)).toEqual(["20%", "50%", "30%"]);
    expect(values()).toEqual([20, 70]);
  });

  it("labels each handle with the two panels it resizes", () => {
    render(<Example />);
    expect(screen.getByRole("slider", { name: "Resize Files and Editor" })).toBeTruthy();
    expect(screen.getByRole("slider", { name: "Resize Editor and Preview" })).toBeTruthy();
  });

  it("reports new sizes, moving only the two neighbours", async () => {
    const onSizesChange = vi.fn();
    render(<Example defaultSizes={[20, 50, 30]} onSizesChange={onSizesChange} />);
    handles()[0]?.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onSizesChange).toHaveBeenLastCalledWith([21, 49, 30]);
  });

  it("stays on the controlled sizes until the parent changes them", async () => {
    function Controlled() {
      const [sizes, setSizes] = useState<number[]>([40, 30, 30]);
      return (
        <>
          <Example sizes={sizes} onSizesChange={() => undefined} />
          <button type="button" onClick={() => setSizes([30, 40, 30])}>
            Apply
          </button>
        </>
      );
    }
    const { container } = render(<Controlled />);
    handles()[0]?.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(basis(container)).toEqual(["40%", "30%", "30%"]);
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(basis(container)).toEqual(["30%", "40%", "30%"]);
  });

  it("flips a vertical group so the first panel sits on top", () => {
    const { container } = render(<Example orientation="vertical" defaultSizes={[20, 50, 30]} />);
    expect(container.querySelector('[data-slot="resizable-panels"]')?.className).toContain(
      "flex-col",
    );
    expect(handles()[0]?.getAttribute("aria-orientation")).toBe("vertical");
  });
});

describe("keyboard", () => {
  it("moves a handle by the step with the arrow keys and by ten steps with Page Up and Down", async () => {
    render(<Example defaultSizes={[40, 30, 30]} />);
    handles()[0]?.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(values()[0]).toBe(41);
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(values()[0]).toBe(39);
    await userEvent.keyboard("{PageUp}");
    expect(values()[0]).toBe(49);
  });

  it("stops at each neighbour's minimum and leaves the third panel alone", async () => {
    const { container } = render(<Example defaultSizes={[40, 30, 30]} />);
    handles()[0]?.focus();
    await userEvent.keyboard("{End}");
    expect(basis(container)).toEqual(["50%", "20%", "30%"]);
    await userEvent.keyboard("{Home}");
    expect(basis(container)).toEqual(["20%", "50%", "30%"]);
  });

  it("moves a vertical handle up with ArrowUp", async () => {
    render(<Example orientation="vertical" defaultSizes={[40, 30, 30]} />);
    handles()[0]?.focus();
    await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}");
    expect(values()[0]).toBe(63);
  });

  it("moves a side-by-side handle the way the arrow points in a right-to-left group", async () => {
    render(<Example dir="rtl" defaultSizes={[40, 30, 30]} />);
    handles()[0]?.focus();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}");
    expect(values()[0]).toBe(43);
    await userEvent.keyboard("{ArrowRight}");
    expect(values()[0]).toBe(42);
  });

  it("keeps the keys of a stacked handle in a right-to-left group", async () => {
    render(<Example dir="rtl" orientation="vertical" defaultSizes={[40, 30, 30]} />);
    handles()[0]?.focus();
    await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowRight}");
    expect(values()[0]).toBe(63);
  });

  it("walks the handles with Tab", async () => {
    render(<Example />);
    await userEvent.tab();
    expect(document.activeElement).toBe(handles()[0]);
    await userEvent.tab();
    expect(document.activeElement).toBe(handles()[1]);
  });

  it("reports the committed sizes once when a key press ends", async () => {
    const onSizesCommit = vi.fn();
    render(<Example defaultSizes={[40, 30, 30]} onSizesCommit={onSizesCommit} />);
    handles()[0]?.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onSizesCommit).toHaveBeenCalledTimes(1);
    expect(onSizesCommit).toHaveBeenCalledWith([41, 29, 30]);
  });
});

describe("axe", () => {
  it("has no violations in either orientation", async () => {
    const horizontal = render(<Example />);
    expect(await axeViolations(horizontal.container)).toEqual([]);
    horizontal.unmount();
    const vertical = render(<Example orientation="vertical" />);
    expect(await axeViolations(vertical.container)).toEqual([]);
  });

  it("flags a control without a name inside a panel, proving the check can fail", async () => {
    const { container } = render(
      <ResizablePanels>
        <ResizablePanel label="One">
          <button type="button" />
        </ResizablePanel>
        <ResizablePanel label="Two">Two</ResizablePanel>
      </ResizablePanels>,
    );
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
