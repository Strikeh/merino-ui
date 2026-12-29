import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { TextField } from "./text-field";

describeContract({
  slot: "text-field",
  passthrough: (container) => container.querySelector("input"),
  render: (props) => <TextField label="Email address" {...props} />,
});

describe("interaction", () => {
  it("names the input with its label", () => {
    render(<TextField label="Email address" />);
    expect(screen.getByRole("textbox", { name: "Email address" })).toBeTruthy();
  });

  it("works uncontrolled: typing changes the value and reports it", async () => {
    const onValueChange = vi.fn();
    render(<TextField label="Name" defaultValue="Ada" onValueChange={onValueChange} />);
    const input = screen.getByRole<HTMLInputElement>("textbox");
    await userEvent.type(input, "!");
    expect(input.value).toBe("Ada!");
    expect(onValueChange).toHaveBeenLastCalledWith("Ada!");
  });

  it("works controlled: the parent owns the value", async () => {
    function Controlled() {
      const [value, setValue] = useState("");
      return (
        <TextField label="Code" value={value} onValueChange={(v) => setValue(v.toUpperCase())} />
      );
    }
    render(<Controlled />);
    const input = screen.getByRole<HTMLInputElement>("textbox");
    await userEvent.type(input, "ab");
    expect(input.value).toBe("AB");
  });

  it("marks the field invalid and links the error message to the input", () => {
    render(<TextField label="Name" error="Use at least three characters." />);
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    const message = screen.getByText("Use at least three characters.");
    expect(input.getAttribute("aria-describedby")?.split(" ")).toContain(message.id);
  });

  it("links the description to the input", () => {
    render(<TextField label="Name" description="Shown on your profile." />);
    const input = screen.getByRole("textbox");
    const help = screen.getByText("Shown on your profile.");
    expect(input.getAttribute("aria-describedby")?.split(" ")).toContain(help.id);
  });

  it("does not accept typing while disabled", async () => {
    render(<TextField label="Name" disabled defaultValue="Ada" />);
    const input = screen.getByRole<HTMLInputElement>("textbox");
    await userEvent.type(input, "x");
    expect(input.value).toBe("Ada");
  });

  it("hides decorative adornments from assistive technology", () => {
    const { container } = render(
      <TextField label="Search" leading={<span>L</span>} trailing={<span>T</span>} />,
    );
    expect(
      container.querySelector('[data-slot="text-field-leading"]')?.getAttribute("aria-hidden"),
    ).toBe("true");
    expect(
      container.querySelector('[data-slot="text-field-trailing"]')?.getAttribute("aria-hidden"),
    ).toBe("true");
  });
});

describe("keyboard", () => {
  it("is reached by Tab, in order, and skipped when disabled", async () => {
    render(
      <>
        <TextField label="First" />
        <TextField label="Skipped" disabled />
        <TextField label="Third" />
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "First" }));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Third" }));
  });

  it("moves focus to the input when its label is activated", async () => {
    render(<TextField label="Name" />);
    await userEvent.click(screen.getByText("Name"));
    expect(document.activeElement).toBe(screen.getByRole("textbox"));
  });
});

describe("axe", () => {
  it("has no violations in default, described, invalid and disabled states", async () => {
    const { container } = render(
      <div>
        <TextField label="Email" description="Used for receipts." />
        <TextField label="Name" error="Required." />
        <TextField label="Id" disabled />
        <TextField label="Search" leading={<span>?</span>} />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags an unlabelled input, proving the check can fail", async () => {
    const { container } = render(<input />);
    expect((await axeViolations(container)).join()).toContain("label");
  });
});
