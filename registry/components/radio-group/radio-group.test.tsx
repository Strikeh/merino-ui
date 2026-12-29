import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Radio, RadioGroup } from "./radio-group";

function Plans(props: Record<string, unknown>) {
  return (
    <RadioGroup legend="Plan" {...props}>
      <Radio value="free" label="Free" />
      <Radio value="team" label="Team" description="Up to ten people." />
      <Radio value="scale" label="Scale" />
    </RadioGroup>
  );
}

describeContract({
  slot: "radio-group",
  composable: false,
  render: (props) => <Plans {...props} />,
});

describe("interaction", () => {
  it("names the group with its legend and each radio with its label", () => {
    render(<Plans />);
    expect(screen.getByRole("radiogroup", { name: "Plan" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Team" })).toBeTruthy();
  });

  it("selects on click when uncontrolled and reports the value", async () => {
    const onValueChange = vi.fn();
    render(<Plans onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("radio", { name: "Team" }));
    expect(screen.getByRole("radio", { name: "Team" }).getAttribute("aria-checked")).toBe("true");
    expect(onValueChange).toHaveBeenLastCalledWith("team");
  });

  it("starts on defaultValue", () => {
    render(<Plans defaultValue="scale" />);
    expect(screen.getByRole("radio", { name: "Scale" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: "Free" }).getAttribute("aria-checked")).toBe("false");
  });

  it("stays on the controlled value until the parent changes it", async () => {
    function Controlled() {
      const [value, setValue] = useState("free");
      return (
        <>
          <Plans value={value} onValueChange={() => undefined} />
          <button type="button" onClick={() => setValue("scale")}>
            Pick scale
          </button>
        </>
      );
    }
    render(<Controlled />);
    await userEvent.click(screen.getByRole("radio", { name: "Team" }));
    expect(screen.getByRole("radio", { name: "Free" }).getAttribute("aria-checked")).toBe("true");
    await userEvent.click(screen.getByRole("button", { name: "Pick scale" }));
    expect(screen.getByRole("radio", { name: "Scale" }).getAttribute("aria-checked")).toBe("true");
  });

  it("selects when a label is clicked", async () => {
    render(<Plans />);
    await userEvent.click(screen.getByText("Scale"));
    expect(screen.getByRole("radio", { name: "Scale" }).getAttribute("aria-checked")).toBe("true");
  });

  it("links a radio's description to it", () => {
    render(<Plans />);
    const help = screen.getByText("Up to ten people.");
    expect(
      screen.getByRole("radio", { name: "Team" }).getAttribute("aria-describedby")?.split(" "),
    ).toContain(help.id);
  });

  it("does not select a disabled radio", async () => {
    render(
      <RadioGroup legend="Plan">
        <Radio value="free" label="Free" />
        <Radio value="team" label="Team" disabled />
      </RadioGroup>,
    );
    await userEvent.click(screen.getByRole("radio", { name: "Team" }));
    expect(screen.getByRole("radio", { name: "Team" }).getAttribute("aria-checked")).toBe("false");
  });

  it("submits the chosen value under the group's name", () => {
    const { container } = render(
      <form>
        <Plans name="plan" defaultValue="team" />
      </form>,
    );
    const data = new FormData(container.querySelector("form") as HTMLFormElement);
    expect(data.get("plan")).toBe("team");
  });

  it("reports its orientation for styling", () => {
    const { container } = render(<Plans orientation="horizontal" />);
    expect(
      container.querySelector('[data-slot="radio-group"]')?.getAttribute("data-orientation"),
    ).toBe("horizontal");
  });
});

describe("keyboard", () => {
  it("enters the group with Tab, moves with arrow keys and selects as it moves", async () => {
    render(<Plans defaultValue="free" />);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Free" }));
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Team" }));
    expect(screen.getByRole("radio", { name: "Team" }).getAttribute("aria-checked")).toBe("true");
  });

  it("treats the group as one tab stop", async () => {
    render(
      <>
        <Plans defaultValue="free" />
        <button type="button">After</button>
      </>,
    );
    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
  });

  it("skips a disabled radio when moving with arrow keys", async () => {
    render(
      <RadioGroup legend="Plan" defaultValue="free">
        <Radio value="free" label="Free" />
        <Radio value="team" label="Team" disabled />
        <Radio value="scale" label="Scale" />
      </RadioGroup>,
    );
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Scale" }));
  });
});

// Intent: the browser's own radio buttons take Arrow Left as "next" on a right-to-left page, in a row and
// in a column, so these do too. Three options, because with two both keys end on the other one.
it.each(["horizontal", "vertical"] as const)(
  "takes ArrowLeft as next in a right-to-left %s group",
  async (orientation) => {
    render(
      <RadioGroup legend="Plan" dir="rtl" orientation={orientation} defaultValue="team">
        <Radio value="free" label="Free" />
        <Radio value="team" label="Team" />
        <Radio value="scale" label="Scale" />
      </RadioGroup>,
    );
    await userEvent.tab();
    await userEvent.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Scale" }));
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Free" }));
  },
);

describe("axe", () => {
  it("has no violations with a legend, descriptions, a selection and a disabled radio", async () => {
    const { container } = render(
      <div>
        <Plans defaultValue="team" description="Billed monthly." />
        <RadioGroup aria-label="Size" invalid>
          <Radio value="s" label="Small" disabled />
          <Radio value="l" aria-label="Large" />
        </RadioGroup>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a radio with no accessible name, proving the check can fail", async () => {
    const { container } = render(
      <RadioGroup aria-label="Size">
        <Radio value="s" />
      </RadioGroup>,
    );
    expect((await axeViolations(container)).join()).toContain("aria-toggle-field-name");
  });
});
