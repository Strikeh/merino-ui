import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract, renderInDark, themeOf } from "../../contract/harness";
import { ModelPicker, type Model } from "./model-picker";

const models: Model[] = [
  { id: "swift", name: "Swift", note: "Short answers, right away" },
  { id: "studio", name: "Studio", note: "Needs a team plan", disabled: true },
  { id: "steady", name: "Steady", note: "Everyday writing and code", tag: "New" },
];

describeContract({
  slot: "model-picker",
  render: (props) => <ModelPicker models={models} {...props} />,
});

const trigger = () => screen.getByRole("combobox", { name: "Model" });
const openList = () => userEvent.click(trigger());

describe("interaction", () => {
  // The plan's ask: "Base UI Select with name, one-line note and optional tag"; "ids from the caller".
  it("lists each name with its note and tag, and reports the chosen id", async () => {
    const change = vi.fn();
    render(<ModelPicker models={models} onValueChange={change} />);
    expect(trigger().textContent).toBe("Swift");
    await openList();
    const option = await screen.findByRole("option", { name: /Steady/ });
    expect(option.textContent).toContain("Everyday writing and code");
    expect(option.textContent).toContain("New");
    await userEvent.click(option);
    expect(change).toHaveBeenCalledWith("steady");
    expect(trigger().textContent).toBe("Steady");
  });

  it("stays on a controlled model until the parent changes it", async () => {
    render(<ModelPicker models={models} value="swift" />);
    await openList();
    await userEvent.click(await screen.findByRole("option", { name: /Steady/ }));
    expect(trigger().textContent).toBe("Swift");
  });

  // The plan's ask: "optional effort Low, Medium or High".
  it("shows the effort control only when asked, and reports the choice", async () => {
    const change = vi.fn();
    const { rerender } = render(<ModelPicker models={models} />);
    expect(screen.queryByRole("radiogroup")).toBeNull();
    rerender(<ModelPicker models={models} defaultEffort="medium" onEffortChange={change} />);
    expect(screen.getAllByRole("radio").map((radio) => radio.textContent)).toEqual([
      "Low",
      "Medium",
      "High",
    ]);
    await userEvent.click(screen.getByRole("radio", { name: "High" }));
    expect(change).toHaveBeenCalledWith("high");
    expect(screen.getByRole("radio", { name: "High" }).getAttribute("aria-checked")).toBe("true");
  });

  it("takes the theme of the container it is given", async () => {
    renderInDark((container) => <ModelPicker models={models} container={container} />);
    await openList();
    expect(themeOf(await screen.findByRole("listbox"))).toBe("dark");
  });
});

describe("keyboard", () => {
  it("opens with Enter, skips a disabled model and chooses with Enter", async () => {
    render(<ModelPicker models={models} />);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("listbox");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(trigger().textContent).toBe("Steady");
    expect(trigger()).toBe(document.activeElement);
  });

  it("moves through effort with the arrow keys", async () => {
    render(<ModelPicker models={models} defaultEffort="low" />);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Medium" }).getAttribute("aria-checked")).toBe("true");
  });
});

describe("axe", () => {
  it("has no violations closed, open and disabled", async () => {
    const { container } = render(
      <>
        <ModelPicker models={models} defaultEffort="medium" />
        <ModelPicker label="Other model" models={models} disabled />
      </>,
    );
    expect(await axeViolations(container)).toEqual([]);
    await openList();
    expect(await axeViolations(await screen.findByRole("listbox"))).toEqual([]);
  });

  it("can fail: a picker with an empty name is reported", async () => {
    const { container } = render(<ModelPicker label="" models={[]} />);
    expect(await axeViolations(container)).not.toHaveLength(0);
  });
});
