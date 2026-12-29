import { DirectionProvider } from "@base-ui/react/direction-provider";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { hebrewLine } from "../../contract/line-direction";
import { Combobox } from "./combobox";

const options = [
  { value: "be", label: "Belgium" },
  { value: "fr", label: "France" },
  { value: "de", label: "Germany" },
  { value: "nl", label: "Netherlands", disabled: true },
];

describeContract({
  slot: "combobox",
  passthrough: (container) => container.querySelector('[data-slot="combobox-input"]'),
  render: (props) => <Combobox label="Country" options={options} {...props} />,
});

describe("interaction", () => {
  it("names the input with its label", () => {
    render(<Combobox label="Country" options={options} />);
    expect(screen.getByRole("combobox", { name: "Country" })).toBeTruthy();
  });

  it("filters the list as the person types", async () => {
    render(<Combobox label="Country" options={options} />);
    await userEvent.type(screen.getByRole("combobox"), "fra");
    expect(await screen.findByRole("option", { name: "France" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: "Germany" })).toBeNull();
  });

  it("shows the empty message when nothing matches", async () => {
    render(<Combobox label="Country" options={options} emptyMessage="No country matches." />);
    await userEvent.type(screen.getByRole("combobox"), "zzz");
    expect(await screen.findByText("No country matches.")).toBeTruthy();
  });

  it("does not turn a Hebrew empty message round", async () => {
    render(<Combobox label="Country" options={options} emptyMessage={hebrewLine} />);
    await userEvent.type(screen.getByRole("combobox"), "zzz");
    expect((await screen.findByText(hebrewLine)).closest("[dir], bdi")).toBeNull();
  });

  it("chooses an option on click and reports its value", async () => {
    const onValueChange = vi.fn();
    render(<Combobox label="Country" options={options} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Show options" }));
    await userEvent.click(await screen.findByRole("option", { name: "Germany" }));
    expect(onValueChange).toHaveBeenLastCalledWith("de");
    expect(screen.getByRole<HTMLInputElement>("combobox").value).toBe("Germany");
  });

  it("shows the label of defaultValue in the input", () => {
    render(<Combobox label="Country" options={options} defaultValue="fr" />);
    expect(screen.getByRole<HTMLInputElement>("combobox").value).toBe("France");
  });

  it("stays on the controlled value until the parent changes it", async () => {
    function Controlled() {
      const [value, setValue] = useState<string | null>("be");
      return (
        <>
          <Combobox
            label="Country"
            options={options}
            value={value}
            onValueChange={() => undefined}
          />
          <button type="button" onClick={() => setValue("fr")}>
            Make France
          </button>
        </>
      );
    }
    render(<Controlled />);
    await userEvent.click(screen.getByRole("button", { name: "Show options" }));
    await userEvent.click(await screen.findByRole("option", { name: "Germany" }));
    expect(screen.getByRole<HTMLInputElement>("combobox").value).toBe("Belgium");
    await userEvent.click(screen.getByRole("button", { name: "Make France" }));
    expect(screen.getByRole<HTMLInputElement>("combobox").value).toBe("France");
  });

  it("does not choose a disabled option", async () => {
    const onValueChange = vi.fn();
    render(<Combobox label="Country" options={options} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Show options" }));
    await userEvent.click(await screen.findByRole("option", { name: "Netherlands" }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("links the error message to the input and marks it invalid", () => {
    render(<Combobox label="Country" options={options} error="Choose a country." />);
    const input = screen.getByRole("combobox");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    const message = screen.getByText("Choose a country.");
    expect(input.getAttribute("aria-describedby")?.split(" ")).toContain(message.id);
  });

  it("does not accept typing while disabled", async () => {
    render(<Combobox label="Country" options={options} disabled defaultValue="be" />);
    const input = screen.getByRole<HTMLInputElement>("combobox");
    await userEvent.type(input, "x");
    expect(input.value).toBe("Belgium");
  });

  it("submits the chosen value under its name", () => {
    const { container } = render(
      <form>
        <Combobox label="Country" options={options} name="country" defaultValue="de" />
      </form>,
    );
    const data = new FormData(container.querySelector("form") as HTMLFormElement);
    expect(data.get("country")).toBe("de");
  });
});

describe("keyboard", () => {
  it("is reached by Tab and skipped when disabled", async () => {
    render(
      <>
        <Combobox label="First" options={options} disabled />
        <Combobox label="Second" options={options} />
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("combobox", { name: "Second" }));
  });

  it("opens with ArrowDown, moves with arrows, chooses with Enter", async () => {
    const onValueChange = vi.fn();
    render(<Combobox label="Country" options={options} onValueChange={onValueChange} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    await screen.findByRole("listbox");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("fr");
  });

  it("closes with Escape and keeps focus in the input", async () => {
    render(<Combobox label="Country" options={options} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    await screen.findByRole("listbox");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
  });
});

describe("read from right to left", () => {
  // Intent: Base UI's own Home and End read only the DirectionProvider. Without one, End leaves the caret out
  // of view on a right-to-left page; with one, it does so in a left-to-right field, and Firefox gets the
  // two keys swapped. jsdom has no layout, so the widths are given: 400 px of the text is out of view.
  const press = (field: HTMLInputElement, key: string) => {
    Object.defineProperties(field, {
      scrollWidth: { value: 500, configurable: true },
      clientWidth: { value: 100, configurable: true },
    });
    fireEvent.keyDown(field, { key });
    return { caret: field.selectionStart, scrolled: field.scrollLeft };
  };

  it("shows the end and the start of the text on a page that only sets dir, and still tells the app", () => {
    const heard = vi.fn();
    render(
      <Combobox label="Country" options={options} defaultValue="fr" dir="rtl" onKeyDown={heard} />,
    );
    const field = screen.getByRole<HTMLInputElement>("combobox");
    expect(field.value).toBe("France");
    expect(press(field, "End")).toEqual({ caret: 6, scrolled: -400 });
    expect(press(field, "Home")).toEqual({ caret: 0, scrolled: 0 });
    expect(heard).toHaveBeenCalledTimes(2);
  });

  it("follows the field and not the DirectionProvider around it", () => {
    render(
      <DirectionProvider direction="rtl">
        <Combobox label="Country" options={options} defaultValue="fr" dir="ltr" />
      </DirectionProvider>,
    );
    const field = screen.getByRole<HTMLInputElement>("combobox");
    expect(press(field, "End")).toEqual({ caret: 6, scrolled: 400 });
    expect(press(field, "Home")).toEqual({ caret: 0, scrolled: 0 });
  });
});

describe("axe", () => {
  it("has no violations closed, open, invalid and disabled", async () => {
    render(
      <div>
        <Combobox label="Country" options={options} description="Used for tax." />
        <Combobox label="Billing" options={options} error="Required." />
        <Combobox label="Locked" options={options} disabled />
        <Combobox label="Open one" options={options} defaultOpen />
      </div>,
    );
    await screen.findByRole("listbox");
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("flags a combobox input with no accessible name, proving the check can fail", async () => {
    const { container } = render(
      <div role="combobox" aria-expanded="false" aria-controls="list" tabIndex={0} />,
    );
    expect((await axeViolations(container)).join()).toContain("aria-input-field-name");
  });
});
