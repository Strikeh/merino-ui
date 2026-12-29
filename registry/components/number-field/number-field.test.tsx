import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { NumberField } from "./number-field";

describeContract({
  slot: "number-field",
  passthrough: (container) => container.querySelector("input"),
  render: (props) => <NumberField label="Seats" {...props} />,
});

describe("interaction", () => {
  it("names the input with its label", () => {
    render(<NumberField label="Seats" />);
    expect(screen.getByRole("textbox", { name: "Seats" })).toBeTruthy();
  });

  it("steps up and down with the buttons by step, reporting each value", async () => {
    const onValueChange = vi.fn();
    render(<NumberField label="Seats" defaultValue={12} step={2} onValueChange={onValueChange} />);
    const input = screen.getByRole<HTMLInputElement>("textbox");
    await userEvent.click(screen.getByRole("button", { name: "Increase" }));
    expect(input.value).toBe("14");
    await userEvent.click(screen.getByRole("button", { name: "Decrease" }));
    await userEvent.click(screen.getByRole("button", { name: "Decrease" }));
    expect(input.value).toBe("10");
    expect(onValueChange).toHaveBeenLastCalledWith(10);
  });

  it("stops at min and max and disables the button that cannot move", async () => {
    render(<NumberField label="Seats" defaultValue={2} min={1} max={3} />);
    const input = screen.getByRole<HTMLInputElement>("textbox");
    const minus = screen.getByRole("button", { name: "Decrease" });
    const plus = screen.getByRole("button", { name: "Increase" });
    await userEvent.click(minus);
    expect(input.value).toBe("1");
    expect(minus.getAttribute("aria-disabled") ?? minus.hasAttribute("disabled")).toBeTruthy();
    await userEvent.click(plus);
    await userEvent.click(plus);
    await userEvent.click(plus);
    expect(input.value).toBe("3");
  });

  it("reads the unit with the value", () => {
    render(<NumberField label="Seats" defaultValue={12} unit="seats" />);
    const input = screen.getByRole("textbox");
    const unit = screen.getByText("seats");
    expect(input.getAttribute("aria-describedby")?.split(" ")).toContain(unit.id);
  });

  it("works controlled: the parent owns the value", async () => {
    function Controlled() {
      const [value, setValue] = useState<number | null>(5);
      return <NumberField label="Seats" value={value} onValueChange={(v) => setValue(v)} max={6} />;
    }
    render(<Controlled />);
    await userEvent.click(screen.getByRole("button", { name: "Increase" }));
    await userEvent.click(screen.getByRole("button", { name: "Increase" }));
    expect(screen.getByRole<HTMLInputElement>("textbox").value).toBe("6");
  });

  it("marks the field invalid and links the error", () => {
    render(<NumberField label="Seats" error="Use at most 50 seats." />);
    const input = screen.getByRole("textbox", { name: "Seats" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")?.split(" ")).toContain(
      screen.getByText("Use at most 50 seats.").id,
    );
  });

  it("ignores the buttons while disabled", async () => {
    render(<NumberField label="Seats" disabled defaultValue={4} />);
    await userEvent.click(screen.getByRole("button", { name: "Increase" }));
    expect(screen.getByRole<HTMLInputElement>("textbox").value).toBe("4");
  });
});

describe("keyboard", () => {
  it("steps with ArrowUp and ArrowDown, and by ten with Shift", async () => {
    render(<NumberField label="Seats" defaultValue={12} />);
    const input = screen.getByRole<HTMLInputElement>("textbox");
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowUp}");
    expect(input.value).toBe("13");
    await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}");
    expect(input.value).toBe("3");
  });

  it("jumps to min with Home and max with End", async () => {
    render(<NumberField label="Seats" defaultValue={12} min={1} max={50} />);
    const input = screen.getByRole<HTMLInputElement>("textbox");
    await userEvent.click(input);
    await userEvent.keyboard("{End}");
    expect(input.value).toBe("50");
    await userEvent.keyboard("{Home}");
    expect(input.value).toBe("1");
  });

  it("reaches the input with Tab and leaves the buttons to the pointer", async () => {
    render(
      <>
        <NumberField label="Seats" />
        <button type="button">After</button>
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("textbox"));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
  });
});

describe("axe", () => {
  it("has no violations with a unit, a description, an error and disabled", async () => {
    const { container } = render(
      <div>
        <NumberField label="Seats" unit="seats" defaultValue={12} description="Billed per seat." />
        <NumberField label="Rooms" error="Use at least one." />
        <NumberField label="Beds" disabled />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a stepper with no name, proving the check can fail", async () => {
    const { container } = render(<NumberField label="Seats" decrementLabel="" incrementLabel="" />);
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
