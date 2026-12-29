import { DirectionProvider } from "@base-ui/react/direction-provider";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import {
  TimeField,
  timeFieldFormat,
  timeFieldParse,
  timeFieldSteps,
  timeFieldUsesTwelveHours,
} from "./time-field";

const Field = (props: Record<string, unknown>) => <TimeField label="Start time" {...props} />;
const input = () => screen.getByRole<HTMLInputElement>("combobox", { name: "Start time" });
const options = async () =>
  (await screen.findAllByRole("option")).map((option) => option.textContent);

describeContract({
  slot: "time-field",
  passthrough: (container) => container.querySelector('[data-slot="time-field-input"]'),
  render: (props) => <Field {...props} />,
});

describe("typed times (intent: typing 930 gives 09:30)", () => {
  it("reads digits as hours and minutes", () => {
    expect(timeFieldParse("930")).toBe("09:30");
    expect(timeFieldParse("0930")).toBe("09:30");
    expect(timeFieldParse("1530")).toBe("15:30");
    expect(timeFieldParse("7")).toBe("07:00");
    expect(timeFieldParse("21")).toBe("21:00");
    expect(timeFieldParse("9:30")).toBe("09:30");
    expect(timeFieldParse("9.30")).toBe("09:30");
    expect(timeFieldParse("9h30")).toBe("09:30");
    expect(timeFieldParse("9:3")).toBe("09:30");
    expect(timeFieldParse("0")).toBe("00:00");
    expect(timeFieldParse("23:59")).toBe("23:59");
  });

  it("reads am and pm", () => {
    expect(timeFieldParse("930pm")).toBe("21:30");
    expect(timeFieldParse("9:30 PM")).toBe("21:30");
    expect(timeFieldParse("9:30 a.m.")).toBe("09:30");
    expect(timeFieldParse("12 am")).toBe("00:00");
    expect(timeFieldParse("12 pm")).toBe("12:00");
    expect(timeFieldParse("12:15am")).toBe("00:15");
  });

  it("refuses times that do not exist and text that is not a time", () => {
    expect(timeFieldParse("2575")).toBeNull();
    expect(timeFieldParse("24:00")).toBeNull();
    expect(timeFieldParse("9:60")).toBeNull();
    expect(timeFieldParse("13 pm")).toBeNull();
    expect(timeFieldParse("0 pm")).toBeNull();
    expect(timeFieldParse("12345")).toBeNull();
    expect(timeFieldParse("noon")).toBeNull();
    expect(timeFieldParse("")).toBeNull();
  });

  it("reads the locale's own digits", () => {
    expect(timeFieldParse(timeFieldFormat("09:30", "ar-EG", false), "ar-EG")).toBe("09:30");
  });
});

describe("clock style and steps (intent: 15-minute steps by default, 12-hour or 24-hour from the locale)", () => {
  it("follows the locale's clock", () => {
    expect(timeFieldUsesTwelveHours("en-US")).toBe(true);
    expect(timeFieldUsesTwelveHours("nl-BE")).toBe(false);
    expect(timeFieldUsesTwelveHours("en-GB")).toBe(false);
    expect(timeFieldFormat("21:30", "en-US")).toMatch(/^9:30\sPM$/);
    expect(timeFieldFormat("09:05", "nl-BE")).toBe("09:05");
    expect(timeFieldFormat("00:00", "en-US")).toMatch(/^12:00\sAM$/);
  });

  it("lists a day in 15-minute steps unless step says otherwise", () => {
    const quarter = timeFieldSteps(15);
    expect(quarter).toHaveLength(96);
    expect(quarter.slice(0, 5)).toEqual(["00:00", "00:15", "00:30", "00:45", "01:00"]);
    expect(quarter.at(-1)).toBe("23:45");
    expect(timeFieldSteps(30)).toHaveLength(48);
    expect(timeFieldSteps(60).at(-1)).toBe("23:00");
  });
});

describe("interaction", () => {
  it("turns 930 into 09:30 on blur and shows it in the field", async () => {
    const onValueChange = vi.fn();
    render(<Field locale="nl-BE" onValueChange={onValueChange} />);
    await userEvent.type(input(), "930");
    await userEvent.tab();
    expect(onValueChange).toHaveBeenLastCalledWith("09:30");
    expect(input().value).toBe("09:30");
  });

  it("keeps a typed time that is not on a step", async () => {
    const onValueChange = vi.fn();
    render(<Field locale="nl-BE" onValueChange={onValueChange} />);
    await userEvent.type(input(), "937");
    await userEvent.tab();
    expect(onValueChange).toHaveBeenLastCalledWith("09:37");
    expect(await options()).toContain("09:37");
  });

  it("lists every 15 minutes by default and every step minutes when asked", async () => {
    const { unmount } = render(<Field locale="nl-BE" />);
    await userEvent.click(screen.getByRole("button", { name: "Show times", hidden: true }));
    expect(await options()).toHaveLength(96);
    expect((await options()).slice(0, 3)).toEqual(["00:00", "00:15", "00:30"]);
    unmount();
    render(<Field locale="nl-BE" step={30} />);
    await userEvent.click(screen.getByRole("button", { name: "Show times", hidden: true }));
    expect(await options()).toHaveLength(48);
  });

  it("filters the list by the digits typed", async () => {
    render(<Field locale="nl-BE" />);
    await userEvent.type(input(), "21");
    expect(await options()).toEqual(["21:00", "21:15", "21:30", "21:45"]);
  });

  it("filters a 12-hour list by hour and by am or pm", async () => {
    render(<Field locale="en-US" />);
    await userEvent.type(input(), "9 p");
    expect((await options()).map((text) => text?.replace(/\s/g, " "))).toEqual([
      "9:00 PM",
      "9:15 PM",
      "9:30 PM",
      "9:45 PM",
    ]);
  });

  it("chooses a time with a click and shows the whole list again when reopened", async () => {
    render(<Field locale="nl-BE" defaultValue="09:30" />);
    expect(input().value).toBe("09:30");
    await userEvent.click(screen.getByRole("button", { name: "Show times", hidden: true }));
    expect(await options()).toHaveLength(96);
    await userEvent.click(screen.getByRole("option", { name: "14:00" }));
    expect(input().value).toBe("14:00");
  });

  it("shows an error for text that is not a time, and clears the value", async () => {
    const onValueChange = vi.fn();
    render(<Field locale="nl-BE" defaultValue="09:30" onValueChange={onValueChange} />);
    await userEvent.clear(input());
    await userEvent.type(input(), "2575");
    await userEvent.tab();
    expect(screen.getByText("Enter a time such as 09:30.")).toBeTruthy();
    expect(input().getAttribute("aria-invalid")).toBe("true");
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it("clears the value when the text is emptied, without an error", async () => {
    const onValueChange = vi.fn();
    render(<Field locale="nl-BE" defaultValue="09:30" onValueChange={onValueChange} />);
    await userEvent.clear(input());
    await userEvent.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(input().getAttribute("aria-invalid")).toBeNull();
  });

  it("stays on the controlled value until the parent changes it", async () => {
    function Host() {
      const [value, setValue] = useState<string | null>("09:30");
      return (
        <>
          <button type="button" onClick={() => setValue("18:45")}>
            Evening
          </button>
          <Field locale="nl-BE" value={value} onValueChange={setValue} />
        </>
      );
    }
    render(<Host />);
    expect(input().value).toBe("09:30");
    await userEvent.click(screen.getByRole("button", { name: "Evening" }));
    expect(input().value).toBe("18:45");
  });

  it("follows hourCycle over the locale", () => {
    render(<Field locale="nl-BE" hourCycle={12} defaultValue="21:30" />);
    expect(input().value).toMatch(/^9:30\s(PM|p\.\s?m\.|nm\.)$/i);
  });

  it("submits the HH:mm value under its name", () => {
    const { container } = render(
      <form>
        <Field locale="en-US" name="start" defaultValue="21:30" />
      </form>,
    );
    expect(new FormData(container.querySelector("form") as HTMLFormElement).get("start")).toBe(
      "21:30",
    );
  });

  it("does not open when disabled", () => {
    render(<Field disabled />);
    expect(input().disabled).toBe(true);
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Show times", hidden: true }).disabled,
    ).toBe(true);
  });
});

describe("keyboard", () => {
  it("commits typed text with Enter and writes it on the locale's clock", async () => {
    const onValueChange = vi.fn();
    render(<Field locale="en-US" onValueChange={onValueChange} />);
    await userEvent.type(input(), "930pm{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("21:30");
    expect(input().value).toMatch(/^9:30\sPM$/);
  });

  it("chooses a time from the list with the keyboard", async () => {
    const onValueChange = vi.fn();
    render(<Field locale="nl-BE" onValueChange={onValueChange} />);
    input().focus();
    await userEvent.keyboard("{ArrowDown}");
    await screen.findByRole("listbox");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("00:15");
    expect(input().value).toBe("00:15");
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
    render(<Field locale="en-GB" defaultValue="09:30" dir="rtl" onKeyDown={heard} />);
    const field = screen.getByRole<HTMLInputElement>("combobox");
    expect(field.value).toBe("09:30");
    expect(press(field, "End")).toEqual({ caret: 5, scrolled: -400 });
    expect(press(field, "Home")).toEqual({ caret: 0, scrolled: 0 });
    expect(heard).toHaveBeenCalledTimes(2);
  });

  it("follows the field and not the DirectionProvider around it", () => {
    render(
      <DirectionProvider direction="rtl">
        <Field locale="en-GB" defaultValue="09:30" dir="ltr" />
      </DirectionProvider>,
    );
    const field = screen.getByRole<HTMLInputElement>("combobox");
    expect(press(field, "End")).toEqual({ caret: 5, scrolled: 400 });
    expect(press(field, "Home")).toEqual({ caret: 0, scrolled: 0 });
  });
});

describe("axe", () => {
  it("passes closed, with an error and disabled", async () => {
    const { container } = render(
      <div>
        <Field defaultValue="09:30" />
        <TimeField label="End time" error="Choose a time." />
        <TimeField label="Locked" disabled />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("passes open", async () => {
    render(<Field defaultOpen />);
    await screen.findByRole("listbox");
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("can fail: it reports an unnamed button next to the field", async () => {
    const { container } = render(
      <div>
        <Field />
        <button type="button" />
      </div>,
    );
    expect((await axeViolations(container)).join("\n")).toMatch(/button-name/);
  });
});

describe("typing, locale and form integration (intent: typed input is committed as typed; shown text follows the locale)", () => {
  it("rejects text that is not a time on Enter instead of choosing midnight", async () => {
    const onValueChange = vi.fn();
    render(<Field locale="nl-BE" onValueChange={onValueChange} />);
    await userEvent.type(input(), "xyz{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByText(/Enter a time such as 09:30/)).toBeTruthy();
  });

  it("commits 1:5 as 01:50 on Enter instead of the first listed match", async () => {
    const onValueChange = vi.fn();
    render(<Field locale="nl-BE" onValueChange={onValueChange} />);
    await userEvent.type(input(), "1:5{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("01:50");
    expect(input().value).toBe("01:50");
  });

  it("reads back the locale's own am and pm markers", () => {
    const written = timeFieldFormat("21:30", "ar-EG", true);
    expect(written).toContain("م");
    expect(timeFieldParse(written, "ar-EG")).toBe("21:30");
    expect(timeFieldParse("9:30 م", "ar-EG")).toBe("21:30");
    expect(timeFieldParse("9:30 pm", "ar-EG")).toBe("21:30");
  });

  it("keeps a selected time when an untouched field is tabbed through in ar-EG", async () => {
    const onValueChange = vi.fn();
    render(
      <Field locale="ar-EG" hourCycle={12} defaultValue="21:30" onValueChange={onValueChange} />,
    );
    input().focus();
    await userEvent.tab();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("rewrites the shown time when hourCycle changes", () => {
    const { rerender } = render(<Field locale="en-US" hourCycle={24} defaultValue="21:30" />);
    expect(input().value).toBe("21:30");
    rerender(<Field locale="en-US" hourCycle={12} defaultValue="21:30" />);
    expect(input().value).toMatch(/^9:30\sPM$/);
  });

  it("runs the caller's blur and key handlers beside its own commit", async () => {
    const onBlur = vi.fn();
    const onKeyDown = vi.fn();
    const onValueChange = vi.fn();
    render(
      <Field locale="nl-BE" onBlur={onBlur} onKeyDown={onKeyDown} onValueChange={onValueChange} />,
    );
    await userEvent.type(input(), "930");
    await userEvent.tab();
    expect(onKeyDown).toHaveBeenCalled();
    expect(onBlur).toHaveBeenCalled();
    expect(onValueChange).toHaveBeenLastCalledWith("09:30");
  });

  it("submits through the form its form attribute names", () => {
    render(
      <>
        <form id="outside" data-testid="f" />
        <Field name="start" form="outside" defaultValue="09:30" />
      </>,
    );
    expect(new FormData(screen.getByTestId<HTMLFormElement>("f")).get("start")).toBe("09:30");
  });
});

describe("day periods, drafts and composition (intent: the list, the parser and the draft read the same text)", () => {
  it("lists only afternoon times for a locale's own pm marker, and only morning times for its am marker", async () => {
    render(<Field locale="ar-EG" hourCycle={12} />);
    await userEvent.type(input(), "9:30 م");
    expect(await options()).toEqual([timeFieldFormat("21:30", "ar-EG", true)]);
    await userEvent.clear(input());
    await userEvent.type(input(), "9:30 ص");
    expect(await options()).toEqual([timeFieldFormat("09:30", "ar-EG", true)]);
  });

  it("lists 21:30 for 9:30 PM on a 24-hour list", async () => {
    render(<Field locale="nl-BE" />);
    await userEvent.type(input(), "9:30 PM");
    expect(await options()).toEqual(["21:30"]);
  });

  it("lists only 01:30 for 1:3 on a 24-hour list, not 13:00 to 13:45", async () => {
    render(<Field locale="nl-BE" />);
    await userEvent.type(input(), "1:3");
    expect(await options()).toEqual(["01:30"]);
  });

  it("reads a time typed after clearing in the current locale, not the cleared draft's", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Field locale="en-US" hourCycle={12} onValueChange={onValueChange} />,
    );
    // A typed space leaves the field empty, so paste the whitespace to keep it as a draft.
    input().focus();
    await userEvent.paste(" ");
    rerender(<Field locale="ar-EG" hourCycle={12} onValueChange={onValueChange} />);
    await userEvent.type(input(), "9:30 م");
    await userEvent.tab();
    expect(onValueChange).toHaveBeenLastCalledWith("21:30");
  });

  it("does not list 21:30 for 21:30 PM, which the parser rejects", async () => {
    render(<Field locale="nl-BE" />);
    await userEvent.type(input(), "21:30 PM");
    expect(screen.queryAllByRole("option")).toEqual([]);
  });

  it("keeps reading a draft in the locale it started in while typing continues in another", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Field locale="ar-EG" hourCycle={12} onValueChange={onValueChange} />,
    );
    await userEvent.type(input(), "9:30 ");
    rerender(<Field locale="en-US" hourCycle={12} onValueChange={onValueChange} />);
    await userEvent.type(input(), "م");
    await userEvent.tab();
    expect(onValueChange).toHaveBeenLastCalledWith("21:30");
  });

  it("does not choose a highlighted option when the caller cancels Enter", async () => {
    const onValueChange = vi.fn();
    render(
      <Field
        locale="nl-BE"
        onValueChange={onValueChange}
        onKeyDown={(event: KeyboardEvent) => {
          if (event.key === "Enter") event.preventDefault();
        }}
      />,
    );
    input().focus();
    await userEvent.keyboard("{ArrowDown}");
    await screen.findByRole("listbox");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("reads a half-typed time in the locale it was typed in after the locale changes", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Field locale="ar-EG" hourCycle={12} onValueChange={onValueChange} />,
    );
    await userEvent.type(input(), "9:30 م");
    rerender(<Field locale="en-US" hourCycle={12} onValueChange={onValueChange} />);
    await userEvent.tab();
    expect(onValueChange).toHaveBeenLastCalledWith("21:30");
  });

  it("leaves Enter to the input method while composing and to a caller that cancels it", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<Field locale="nl-BE" onValueChange={onValueChange} />);
    await userEvent.type(input(), "930");
    fireEvent.keyDown(input(), { key: "Enter", isComposing: true });
    expect(onValueChange).not.toHaveBeenCalled();
    rerender(
      <Field
        locale="nl-BE"
        onValueChange={onValueChange}
        onKeyDown={(event: KeyboardEvent) => event.preventDefault()}
      />,
    );
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(onValueChange).not.toHaveBeenCalled();
    rerender(<Field locale="nl-BE" onValueChange={onValueChange} />);
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(onValueChange).toHaveBeenCalledWith("09:30");
  });
});
