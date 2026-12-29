import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CodeField } from "./components/code-field/code-field";
import { NumberField } from "./components/number-field/number-field";
import { PasswordField } from "./components/password-field/password-field";
import { TextField } from "./components/text-field/text-field";
import { Textarea } from "./components/textarea/textarea";

// Which control moved, so a test reads where the nudge played and how often.
let moved: string[] = [];

beforeEach(() => {
  moved = [];
  HTMLElement.prototype.animate = function (this: HTMLElement, keyframes) {
    const sideways = (keyframes as Keyframe[]).some((frame) => "transform" in frame);
    if (sideways) moved.push(this.dataset.slot ?? this.tagName);
    return {} as Animation;
  };
});

afterEach(() => {
  delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
});

const afterSubmit = () => act(() => new Promise((resolve) => setTimeout(resolve, 5)));

type Field = (error: ReactNode) => ReactNode;

const fields: [string, string, Field][] = [
  ["Text field", "text-field-control", (error) => <TextField label="Name" error={error} />],
  ["Textarea", "textarea-field", (error) => <Textarea label="Name" error={error} />],
  ["Number field", "number-field-group", (error) => <NumberField label="Name" error={error} />],
  ["Code field", "code-field-boxes", (error) => <CodeField label="Name" error={error} />],
  [
    "Password field",
    "password-field-control",
    (error) => <PasswordField label="Name" error={error} />,
  ],
];

describe.each(fields)("%s", (_, slot, field) => {
  it("nudges its control once when an error appears, and not again while it stays", () => {
    const { rerender } = render(<div>{field(null)}</div>);
    rerender(<div>{field("Wrong")}</div>);
    rerender(<div>{field("Wrong")}</div>);
    rerender(<div>{field("Still wrong")}</div>);
    expect(moved).toEqual([slot]);
  });

  it("stays still when it is already wrong on the first render", () => {
    render(<div>{field("Wrong")}</div>);
    expect(moved).toEqual([]);
  });

  it("shows only the message with reduced motion", () => {
    const { rerender } = render(<div data-motion="reduced">{field(null)}</div>);
    rerender(<div data-motion="reduced">{field("Wrong")}</div>);
    expect(screen.getByText("Wrong")).toBeTruthy();
    expect(moved).toEqual([]);
  });
});

function Form({ check, children }: { check: () => void; children: ReactNode }) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        check();
      }}
    >
      {children}
      <button type="submit">Send</button>
    </form>
  );
}

const save = () => userEvent.click(screen.getByRole("button", { name: "Send" }));
const name = () => screen.getByRole("textbox", { name: "Name" });

describe("error nudge in a form", () => {
  function Required() {
    const [error, setError] = useState("");
    const [value, setValue] = useState("");
    return (
      <Form check={() => setError(value ? "" : "Enter a name.")}>
        <TextField label="Name" value={value} onValueChange={setValue} error={error || undefined} />
      </Form>
    );
  }

  it("plays once for a submit that finds it wrong and again for each later one", async () => {
    render(<Required />);
    await save();
    await afterSubmit();
    expect(moved).toHaveLength(1);
    await save();
    await afterSubmit();
    expect(moved).toHaveLength(2);
  });

  it("stays still when the submit finds it right", async () => {
    render(<Required />);
    await userEvent.type(name(), "Ada");
    await save();
    await afterSubmit();
    expect(moved).toEqual([]);
  });

  it("stays still under live validation, at once or after a pause", async () => {
    function Live() {
      const [value, setValue] = useState("");
      const [late, setLate] = useState(false);
      return (
        <>
          <TextField
            label="Name"
            value={value}
            onValueChange={setValue}
            error={value.length === 1 || late ? "Too short." : undefined}
          />
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setLate(true)}
          >
            Timer fires
          </button>
        </>
      );
    }
    render(<Live />);
    await userEvent.type(name(), "a");
    await userEvent.type(name(), "bc");
    await userEvent.click(screen.getByRole("button", { name: "Timer fires" }));
    expect(screen.getByText("Too short.")).toBeTruthy();
    expect(moved).toEqual([]);
  });

  it("plays for a check made when the person leaves the field", async () => {
    function OnBlur() {
      const [error, setError] = useState("");
      return (
        <>
          <TextField
            label="Name"
            error={error || undefined}
            onBlur={() => setError("Too short.")}
          />
          <button type="button">Elsewhere</button>
        </>
      );
    }
    render(<OnBlur />);
    await userEvent.type(name(), "a");
    await userEvent.tab();
    expect(moved).toEqual(["text-field-control"]);
  });

  it("plays for a server answer to a submit made with Enter", async () => {
    let answer = () => {};
    function Server() {
      const [error, setError] = useState("");
      return (
        <Form check={() => (answer = () => setError("That name is taken."))}>
          <TextField label="Name" error={error || undefined} />
        </Form>
      );
    }
    render(<Server />);
    await userEvent.type(name(), "Ada{Enter}");
    await afterSubmit();
    expect(moved).toEqual([]);
    act(() => answer());
    expect(moved).toHaveLength(1);
  });

  it("plays for a server answer to a full code, though focus stays in the last box", async () => {
    let answer = () => {};
    function Code() {
      const [error, setError] = useState("");
      return (
        <CodeField
          label="Name"
          length={4}
          error={error || undefined}
          onComplete={() => (answer = () => setError("That code is wrong."))}
        />
      );
    }
    render(<Code />);
    await userEvent.click(screen.getAllByRole("textbox")[0]!);
    await userEvent.keyboard("4821");
    act(() => answer());
    expect(moved).toEqual(["code-field-boxes"]);
  });

  it("stays still while a stepper or an arrow key drives a number out of bounds", async () => {
    function Seats() {
      const [value, setValue] = useState<number | null>(5);
      return (
        <NumberField
          label="Name"
          value={value}
          onValueChange={setValue}
          error={(value ?? 0) > 5 ? "Five seats at most." : undefined}
        />
      );
    }
    render(<Seats />);
    await userEvent.click(screen.getByRole("button", { name: "Increase" }));
    expect(screen.getByText("Five seats at most.")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Decrease" }));
    await userEvent.click(name());
    await userEvent.keyboard("{ArrowUp}");
    expect(moved).toEqual([]);
  });
});
