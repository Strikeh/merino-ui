import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Switch } from "./switch";

describeContract({
  slot: "switch",
  render: (props) => <Switch aria-label="Notifications" {...props} />,
});

describe("interaction", () => {
  it("toggles on click when uncontrolled and reports the new state", async () => {
    const onCheckedChange = vi.fn();
    render(<Switch label="Notifications" onCheckedChange={onCheckedChange} />);
    const control = screen.getByRole("switch", { name: "Notifications" });
    expect(control.getAttribute("aria-checked")).toBe("false");
    await userEvent.click(control);
    expect(control.getAttribute("aria-checked")).toBe("true");
    expect(control.dataset["checked"]).toBeDefined();
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
  });

  it("starts on with defaultChecked", () => {
    render(<Switch label="Notifications" defaultChecked />);
    expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("true");
  });

  it("stays on the controlled value until the parent changes it", async () => {
    function Controlled() {
      const [on, setOn] = useState(false);
      return (
        <>
          <Switch label="Notifications" checked={on} onCheckedChange={() => undefined} />
          <button type="button" onClick={() => setOn(true)}>
            Turn on
          </button>
        </>
      );
    }
    render(<Controlled />);
    const control = screen.getByRole("switch");
    await userEvent.click(control);
    expect(control.getAttribute("aria-checked")).toBe("false");
    await userEvent.click(screen.getByRole("button", { name: "Turn on" }));
    expect(control.getAttribute("aria-checked")).toBe("true");
  });

  it("toggles when its label text is clicked", async () => {
    render(<Switch label="Notifications" />);
    await userEvent.click(screen.getByText("Notifications"));
    expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("true");
  });

  it("does not toggle while disabled", async () => {
    const onCheckedChange = vi.fn();
    render(<Switch label="Notifications" disabled onCheckedChange={onCheckedChange} />);
    await userEvent.click(screen.getByRole("switch"));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("links the description to the switch", () => {
    render(<Switch label="Notifications" description="Sent every morning." />);
    const help = screen.getByText("Sent every morning.");
    expect(screen.getByRole("switch").getAttribute("aria-describedby")?.split(" ")).toContain(
      help.id,
    );
  });

  it("submits its name and value with a form when on", () => {
    const { container } = render(
      <form>
        <Switch aria-label="Notifications" name="notify" value="yes" defaultChecked />
      </form>,
    );
    const data = new FormData(container.querySelector("form") as HTMLFormElement);
    expect(data.get("notify")).toBe("yes");
  });
});

describe("keyboard", () => {
  it("toggles with Space and is reached by Tab", async () => {
    render(<Switch label="Notifications" />);
    await userEvent.tab();
    const control = screen.getByRole("switch");
    expect(document.activeElement).toBe(control);
    await userEvent.keyboard(" ");
    expect(control.getAttribute("aria-checked")).toBe("true");
    await userEvent.keyboard(" ");
    expect(control.getAttribute("aria-checked")).toBe("false");
  });

  it("is skipped by Tab when disabled", async () => {
    render(
      <>
        <Switch label="First" disabled />
        <Switch label="Second" />
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("switch", { name: "Second" }));
  });
});

describe("axe", () => {
  it("has no violations with a label, a description, no visible label and disabled", async () => {
    const { container } = render(
      <div>
        <Switch label="Notifications" description="Sent every morning." />
        <Switch aria-label="Dark mode" defaultChecked />
        <Switch label="Beta" disabled />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a switch with no accessible name, proving the check can fail", async () => {
    const { container } = render(<Switch />);
    expect((await axeViolations(container)).join()).toContain("aria-toggle-field-name");
  });
});
