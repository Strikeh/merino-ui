import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Checkbox, CheckboxGroup } from "./checkbox";

describeContract({
  slot: "checkbox",
  render: (props) => <Checkbox aria-label="Accept terms" {...props} />,
});

describe("interaction", () => {
  it("toggles on click when uncontrolled and reports the new state", async () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox label="Accept terms" onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole("checkbox", { name: "Accept terms" });
    expect(box.getAttribute("aria-checked")).toBe("false");
    await userEvent.click(box);
    expect(box.getAttribute("aria-checked")).toBe("true");
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
  });

  it("starts checked with defaultChecked", () => {
    render(<Checkbox label="Accept terms" defaultChecked />);
    expect(screen.getByRole("checkbox").getAttribute("aria-checked")).toBe("true");
  });

  it("stays on the controlled value until the parent changes it", async () => {
    function Controlled() {
      const [on, setOn] = useState(false);
      return (
        <>
          <Checkbox label="Accept terms" checked={on} onCheckedChange={() => undefined} />
          <button type="button" onClick={() => setOn(true)}>
            Check it
          </button>
        </>
      );
    }
    render(<Controlled />);
    const box = screen.getByRole("checkbox");
    await userEvent.click(box);
    expect(box.getAttribute("aria-checked")).toBe("false");
    await userEvent.click(screen.getByRole("button", { name: "Check it" }));
    expect(box.getAttribute("aria-checked")).toBe("true");
  });

  it("exposes the mixed state when indeterminate", () => {
    render(<Checkbox label="Select all" indeterminate />);
    expect(screen.getByRole("checkbox").getAttribute("aria-checked")).toBe("mixed");
  });

  it("toggles when its label text is clicked", async () => {
    render(<Checkbox label="Accept terms" />);
    await userEvent.click(screen.getByText("Accept terms"));
    expect(screen.getByRole("checkbox").getAttribute("aria-checked")).toBe("true");
  });

  it("does not toggle while disabled", async () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox label="Accept terms" disabled onCheckedChange={onCheckedChange} />);
    await userEvent.click(screen.getByRole("checkbox"));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("links the description to the checkbox", () => {
    render(<Checkbox label="Accept terms" description="You can withdraw later." />);
    const help = screen.getByText("You can withdraw later.");
    expect(screen.getByRole("checkbox").getAttribute("aria-describedby")?.split(" ")).toContain(
      help.id,
    );
  });

  it("marks an invalid checkbox", () => {
    render(<Checkbox label="Accept terms" invalid />);
    expect(screen.getByRole("checkbox").getAttribute("aria-invalid")).toBe("true");
  });

  it("submits its name and value with a form when checked", () => {
    const { container } = render(
      <form>
        <Checkbox aria-label="Newsletter" name="news" value="yes" defaultChecked />
      </form>,
    );
    const data = new FormData(container.querySelector("form") as HTMLFormElement);
    expect(data.get("news")).toBe("yes");
  });

  it("collects the checked values of a group, uncontrolled", async () => {
    const onValueChange = vi.fn();
    render(
      <CheckboxGroup legend="Notify me by" defaultValue={["email"]} onValueChange={onValueChange}>
        <Checkbox label="Email" value="email" />
        <Checkbox label="Text message" value="sms" />
      </CheckboxGroup>,
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Text message" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["email", "sms"]);
    await userEvent.click(screen.getByRole("checkbox", { name: "Email" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["sms"]);
  });

  it("keeps a controlled group on the parent's value", async () => {
    render(
      <CheckboxGroup legend="Notify me by" value={["email"]} onValueChange={() => undefined}>
        <Checkbox label="Email" value="email" />
        <Checkbox label="Text message" value="sms" />
      </CheckboxGroup>,
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Text message" }));
    expect(
      screen.getByRole("checkbox", { name: "Text message" }).getAttribute("aria-checked"),
    ).toBe("false");
  });

  it("names the group with its legend", () => {
    render(
      <CheckboxGroup legend="Notify me by">
        <Checkbox label="Email" value="email" />
      </CheckboxGroup>,
    );
    expect(screen.getByRole("group", { name: "Notify me by" })).toBeTruthy();
  });
});

describe("keyboard", () => {
  it("toggles with Space and is reached by Tab", async () => {
    render(<Checkbox label="Accept terms" />);
    await userEvent.tab();
    const box = screen.getByRole("checkbox");
    expect(document.activeElement).toBe(box);
    await userEvent.keyboard(" ");
    expect(box.getAttribute("aria-checked")).toBe("true");
    await userEvent.keyboard(" ");
    expect(box.getAttribute("aria-checked")).toBe("false");
  });

  it("is skipped by Tab when disabled", async () => {
    render(
      <>
        <Checkbox label="First" disabled />
        <Checkbox label="Second" />
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("checkbox", { name: "Second" }));
  });
});

describe("axe", () => {
  it("has no violations when labelled, described, checked, mixed, invalid, disabled and grouped", async () => {
    const { container } = render(
      <div>
        <Checkbox label="Accept terms" description="You can withdraw later." />
        <Checkbox label="Select all" indeterminate />
        <Checkbox aria-label="Row 1" defaultChecked />
        <Checkbox label="Beta" disabled />
        <Checkbox label="Agree" invalid />
        <CheckboxGroup legend="Notify me by">
          <Checkbox label="Email" value="email" />
          <Checkbox label="Text message" value="sms" />
        </CheckboxGroup>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a checkbox with no accessible name, proving the check can fail", async () => {
    const { container } = render(<Checkbox />);
    expect((await axeViolations(container)).join()).toContain("aria-toggle-field-name");
  });
});
