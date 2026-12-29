import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Checkbox, CheckboxGroup } from "../checkbox/checkbox";
import { Field, FieldControl } from "./field";

describeContract({
  slot: "field",
  render: (props) => (
    <Field label="Delivery date" {...props}>
      <FieldControl render={<input type="date" />} />
    </Field>
  ),
});

describeContract({
  slot: "field",
  render: (props) => (
    <Field group label="Notify me by" {...props}>
      <CheckboxGroup>
        <Checkbox value="email" label="Email" />
      </CheckboxGroup>
    </Field>
  ),
});

describe("interaction", () => {
  it("names a custom control with the label and links the hint and error to it", () => {
    render(
      <Field label="Delivery date" description="We deliver on weekdays." error="Pick a later date.">
        <FieldControl render={<input type="date" />} />
      </Field>,
    );
    const input = screen.getByLabelText("Delivery date");
    const ids = input.getAttribute("aria-describedby")?.split(" ") ?? [];
    expect(ids).toContain(screen.getByText("We deliver on weekdays.").id);
    expect(ids).toContain(screen.getByText("Pick a later date.").id);
    expect(input.getAttribute("aria-invalid")).toBe("true");
  });

  it("names a group by its legend and links the error with aria-describedby", () => {
    render(
      <Field group label="Notify me by" error="Pick at least one.">
        <CheckboxGroup>
          <Checkbox value="email" label="Email" />
        </CheckboxGroup>
      </Field>,
    );
    const group = screen.getByRole("group", { name: "Notify me by" });
    expect(group.tagName).toBe("FIELDSET");
    expect(group.getAttribute("aria-describedby")?.split(" ")).toContain(
      screen.getByText("Pick at least one.").id,
    );
  });

  it("shows no error and no invalid mark without one", () => {
    const { container } = render(
      <Field label="Delivery date">
        <FieldControl render={<input type="date" />} />
      </Field>,
    );
    expect(container.querySelector('[data-slot="field-error"]')).toBeNull();
    expect(screen.getByLabelText("Delivery date").getAttribute("aria-invalid")).toBeNull();
  });

  it("marks a required label without reading the mark out", () => {
    const { container } = render(
      <Field required label="Delivery date">
        <FieldControl render={<input type="date" />} />
      </Field>,
    );
    expect(
      container.querySelector('[data-slot="field-required"]')?.getAttribute("aria-hidden"),
    ).toBe("true");
  });

  it("disables the controls of a group", () => {
    render(
      <Field group disabled label="Notify me by">
        <CheckboxGroup>
          <Checkbox value="email" label="Email" />
        </CheckboxGroup>
      </Field>,
    );
    expect(screen.getByRole("group", { name: "Notify me by" }).hasAttribute("disabled")).toBe(true);
  });
});

describe("keyboard", () => {
  it("focuses the control when its label is pressed", async () => {
    render(
      <Field label="Delivery date">
        <FieldControl render={<input type="date" />} />
      </Field>,
    );
    await userEvent.click(screen.getByText("Delivery date"));
    expect(document.activeElement).toBe(screen.getByLabelText("Delivery date"));
  });

  it("adds no tab stop of its own around a group", async () => {
    render(
      <Field group label="Notify me by">
        <CheckboxGroup>
          <Checkbox value="email" label="Email" />
          <Checkbox value="text" label="Text" />
        </CheckboxGroup>
      </Field>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("checkbox", { name: "Email" }));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("checkbox", { name: "Text" }));
  });
});

describe("axe", () => {
  it("has no violations for a custom control and for a group with an error", async () => {
    const { container } = render(
      <div>
        <Field label="Delivery date" description="We deliver on weekdays." error="Too soon.">
          <FieldControl render={<input type="date" />} />
        </Field>
        <Field group label="Notify me by" error="Pick at least one.">
          <CheckboxGroup>
            <Checkbox value="email" label="Email" />
          </CheckboxGroup>
        </Field>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a control with no name, proving the check can fail", async () => {
    const { container } = render(<input type="date" />);
    expect((await axeViolations(container)).join()).toContain("label");
  });
});
