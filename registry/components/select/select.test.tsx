import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Select } from "./select";

const options = [
  { value: "owner", label: "Owner" },
  { value: "admin", label: "Admin" },
  { value: "viewer", label: "Viewer", disabled: true },
];

describeContract({
  slot: "select",
  passthrough: (container) => container.querySelector('[data-slot="select-trigger"]'),
  render: (props) => <Select label="Role" options={options} {...props} />,
});

describe("interaction", () => {
  it("names the trigger with its label", () => {
    render(<Select label="Role" options={options} />);
    expect(screen.getByRole("combobox", { name: /Role/ })).toBeTruthy();
  });

  it("shows the placeholder until something is chosen", () => {
    render(<Select label="Role" options={options} placeholder="Choose a role" />);
    expect(screen.getByRole("combobox").textContent).toContain("Choose a role");
  });

  it("opens on click, chooses an option and reports its value", async () => {
    const onValueChange = vi.fn();
    render(<Select label="Role" options={options} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(await screen.findByRole("option", { name: "Admin" }));
    expect(onValueChange).toHaveBeenLastCalledWith("admin");
    expect(screen.getByRole("combobox").textContent).toContain("Admin");
  });

  it("shows the label of defaultValue", () => {
    render(<Select label="Role" options={options} defaultValue="owner" />);
    expect(screen.getByRole("combobox").textContent).toContain("Owner");
  });

  it("stays on the controlled value until the parent changes it", async () => {
    function Controlled() {
      const [value, setValue] = useState<string | null>("owner");
      return (
        <>
          <Select label="Role" options={options} value={value} onValueChange={() => undefined} />
          <button type="button" onClick={() => setValue("admin")}>
            Make admin
          </button>
        </>
      );
    }
    render(<Controlled />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(await screen.findByRole("option", { name: "Admin" }));
    expect(screen.getByRole("combobox").textContent).toContain("Owner");
    await userEvent.click(screen.getByRole("button", { name: "Make admin" }));
    expect(screen.getByRole("combobox").textContent).toContain("Admin");
  });

  it("does not choose a disabled option", async () => {
    const onValueChange = vi.fn();
    render(<Select label="Role" options={options} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(await screen.findByRole("option", { name: "Viewer" }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("renders grouped options with their headings", async () => {
    render(
      <Select
        label="Region"
        options={[
          { label: "Europe", options: [{ value: "be", label: "Brussels" }] },
          { label: "Americas", options: [{ value: "ca", label: "Toronto" }] },
        ]}
      />,
    );
    await userEvent.click(screen.getByRole("combobox"));
    expect(await screen.findByText("Europe")).toBeTruthy();
    expect(await screen.findByRole("option", { name: "Toronto" })).toBeTruthy();
  });

  it("opens controlled through open and reports changes", async () => {
    const onOpenChange = vi.fn();
    render(<Select label="Role" options={options} open={false} onOpenChange={onOpenChange} />);
    await userEvent.click(screen.getByRole("combobox"));
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(true));
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("links the error message to the trigger and marks it invalid", () => {
    render(<Select label="Role" options={options} error="Choose a role." />);
    const trigger = screen.getByRole("combobox");
    expect(trigger.getAttribute("aria-invalid")).toBe("true");
    const message = screen.getByText("Choose a role.");
    expect(trigger.getAttribute("aria-describedby")?.split(" ")).toContain(message.id);
  });

  it("does not open while disabled", async () => {
    render(<Select label="Role" options={options} disabled />);
    await userEvent.click(screen.getByRole("combobox"));
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("submits the chosen value under its name", () => {
    const { container } = render(
      <form>
        <Select label="Role" options={options} name="role" defaultValue="admin" />
      </form>,
    );
    const data = new FormData(container.querySelector("form") as HTMLFormElement);
    expect(data.get("role")).toBe("admin");
  });
});

describe("keyboard", () => {
  it("is reached by Tab and skipped when disabled", async () => {
    render(
      <>
        <Select label="First" options={options} disabled />
        <Select label="Second" options={options} />
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("combobox", { name: /Second/ }));
  });

  it("opens with Enter, moves with arrows, chooses with Enter and returns focus", async () => {
    const onValueChange = vi.fn();
    render(<Select label="Role" options={options} onValueChange={onValueChange} />);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("listbox");
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("admin");
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
  });

  it("closes with Escape and keeps the value", async () => {
    render(<Select label="Role" options={options} defaultValue="owner" />);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("listbox");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByRole("combobox").textContent).toContain("Owner");
  });
});

describe("axe", () => {
  it("has no violations closed, open, invalid and disabled", async () => {
    const { container } = render(
      <div>
        <Select label="Role" options={options} description="Controls access." />
        <Select label="Plan" options={options} error="Required." />
        <Select label="Locked" options={options} disabled />
        <Select label="Open one" options={options} defaultOpen />
      </div>,
    );
    await screen.findByRole("listbox");
    expect(await axeViolations(document.body)).toEqual([]);
    expect(container).toBeTruthy();
  });

  it("flags a select trigger with no accessible name, proving the check can fail", async () => {
    const { container } = render(
      <div role="combobox" aria-expanded="false" aria-controls="list" tabIndex={0} />,
    );
    expect((await axeViolations(container)).join()).toContain("aria-input-field-name");
  });
});
