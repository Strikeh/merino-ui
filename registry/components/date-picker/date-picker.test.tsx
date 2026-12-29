import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { DatePicker, datePickerFormat, datePickerOrder, datePickerParse } from "./date-picker";

/** A Monday. Every test pins "today" so none depends on the day it runs. */
const TODAY = "2026-12-21";

const Picker = (props: Record<string, unknown>) => (
  <DatePicker label="Due date" today={TODAY} {...props} />
);
const input = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Due date" });
const calendarButton = () => screen.getByRole("button", { name: "Choose date" });

describeContract({
  slot: "date-picker",
  passthrough: (container) => container.querySelector('[data-slot="date-picker-input"]'),
  render: (props) => <Picker {...props} />,
});

describe("interaction", () => {
  describe("typed dates (intent: a text field that reads a typed date in the locale)", () => {
    it("reads each locale's own order", () => {
      expect(datePickerOrder("en-US")).toEqual(["month", "day", "year"]);
      expect(datePickerOrder("nl-BE")).toEqual(["day", "month", "year"]);
      expect(datePickerOrder("ja-JP")).toEqual(["year", "month", "day"]);
      expect(datePickerParse("12/11/2026", "en-US")).toBe("2026-12-11");
      expect(datePickerParse("12/11/2026", "nl-BE")).toBe("2026-11-12");
      expect(datePickerParse("2026/12/11", "ja-JP")).toBe("2026-12-11");
    });

    it("accepts separators, two-digit years, eight digits and ISO text", () => {
      expect(datePickerParse("21-12-26", "nl-BE")).toBe("2026-12-21");
      expect(datePickerParse("21.12.2026", "nl-BE")).toBe("2026-12-21");
      expect(datePickerParse("21122026", "nl-BE")).toBe("2026-12-21");
      expect(datePickerParse("2026-12-21", "nl-BE")).toBe("2026-12-21");
      expect(datePickerParse(" 1/2/2026 ", "nl-BE")).toBe("2026-02-01");
    });

    it("refuses dates that do not exist and text that is not a date", () => {
      expect(datePickerParse("31/02/2026", "nl-BE")).toBeNull();
      expect(datePickerParse("29/02/2026", "nl-BE")).toBeNull();
      expect(datePickerParse("29/02/2028", "nl-BE")).toBe("2028-02-29");
      expect(datePickerParse("13/13/2026", "en-US")).toBeNull();
      expect(datePickerParse("21/12", "nl-BE")).toBeNull();
      expect(datePickerParse("tomorrow", "nl-BE")).toBeNull();
      expect(datePickerParse("21/12/202", "nl-BE")).toBeNull();
    });

    it("reads back what it writes, in a locale with its own digits", () => {
      const text = datePickerFormat("2026-12-21", "ar-EG");
      expect(text).not.toMatch(/[0-9]/);
      expect(datePickerParse(text, "ar-EG")).toBe("2026-12-21");
    });

    it("turns typed text into an ISO value on blur and writes it back in the locale's form", async () => {
      const onValueChange = vi.fn();
      render(<Picker locale="nl-BE" onValueChange={onValueChange} />);
      await userEvent.type(input(), "1-2-26");
      await userEvent.tab();
      expect(onValueChange).toHaveBeenLastCalledWith("2026-02-01");
      expect(input().value).toBe("01/02/2026");
    });

    it("shows an error for text that is not a date, and clears the value", async () => {
      const onValueChange = vi.fn();
      render(<Picker locale="nl-BE" defaultValue="2026-12-24" onValueChange={onValueChange} />);
      await userEvent.clear(input());
      await userEvent.type(input(), "31/02/2026");
      await userEvent.tab();
      expect(screen.getByText("Enter a date such as 21/12/2026.")).toBeTruthy();
      expect(input().getAttribute("aria-invalid")).toBe("true");
      expect(onValueChange).toHaveBeenLastCalledWith(null);
    });

    it("refuses a typed date outside min, max or the disabled days", async () => {
      render(<Picker locale="nl-BE" min="2026-12-01" max="2026-12-31" />);
      await userEvent.type(input(), "01/01/2027");
      await userEvent.tab();
      expect(screen.getByText("That date is not available.")).toBeTruthy();
    });

    it("clears the value when the text is emptied, without an error", async () => {
      const onValueChange = vi.fn();
      render(<Picker locale="nl-BE" defaultValue="2026-12-24" onValueChange={onValueChange} />);
      await userEvent.clear(input());
      await userEvent.tab();
      expect(onValueChange).toHaveBeenLastCalledWith(null);
      expect(input().getAttribute("aria-invalid")).toBeNull();
    });

    it("follows a controlled value the parent changes", async () => {
      function Host() {
        const [value, setValue] = useState<string | null>("2026-12-24");
        return (
          <>
            <button type="button" onClick={() => setValue("2027-01-05")}>
              Next
            </button>
            <Picker locale="nl-BE" value={value} onValueChange={setValue} />
          </>
        );
      }
      render(<Host />);
      expect(input().value).toBe("24/12/2026");
      await userEvent.click(screen.getByRole("button", { name: "Next" }));
      expect(input().value).toBe("05/01/2027");
    });

    it("submits the ISO date under its name", () => {
      const { container } = render(
        <form>
          <Picker locale="nl-BE" name="due" defaultValue="2026-12-24" />
        </form>,
      );
      expect(new FormData(container.querySelector("form") as HTMLFormElement).get("due")).toBe(
        "2026-12-24",
      );
    });
  });

  describe("calendar button (intent: opens Calendar in a popover)", () => {
    it("opens Calendar on the typed date and chooses a day, then closes with focus on the button", async () => {
      const onValueChange = vi.fn();
      render(<Picker locale="nl-BE" defaultValue="2026-12-24" onValueChange={onValueChange} />);
      await userEvent.click(calendarButton());
      const grid = await screen.findByRole("grid", { name: /december 2026/i });
      expect(grid).toBeTruthy();
      await vi.waitFor(() =>
        expect(document.activeElement?.getAttribute("data-date")).toBe("2026-12-24"),
      );
      await userEvent.click(document.querySelector('[data-date="2026-12-28"]') as HTMLElement);
      expect(onValueChange).toHaveBeenLastCalledWith("2026-12-28");
      expect(input().value).toBe("28/12/2026");
      await vi.waitFor(() =>
        expect(document.querySelector('[data-slot="date-picker-popup"]')).toBeNull(),
      );
      expect(document.activeElement).toBe(calendarButton());
    });

    it("leaves the calendar button out of the way when the field is disabled", () => {
      render(<Picker disabled />);
      expect((calendarButton() as HTMLButtonElement).disabled).toBe(true);
      expect(input().disabled).toBe(true);
    });
  });

  describe("quick picks (intent: optional chips the caller passes)", () => {
    const quickPicks = [
      { label: "Today", date: (today: string) => today },
      { label: "Tomorrow", date: "2026-12-22" },
      { label: "Next Monday", date: "2026-12-28" },
    ];

    it("shows no chips unless the caller passes them", async () => {
      render(<Picker />);
      await userEvent.click(calendarButton());
      await screen.findByRole("grid");
      expect(document.querySelector('[data-slot="date-picker-chip"]')).toBeNull();
    });

    it("chooses the date a chip names, fills the field and closes", async () => {
      const onValueChange = vi.fn();
      render(<Picker locale="nl-BE" quickPicks={quickPicks} onValueChange={onValueChange} />);
      await userEvent.click(calendarButton());
      await userEvent.click(await screen.findByRole("button", { name: "Next Monday" }));
      expect(onValueChange).toHaveBeenLastCalledWith("2026-12-28");
      expect(input().value).toBe("28/12/2026");
    });

    it("marks the chip that matches the value as pressed", async () => {
      render(<Picker locale="nl-BE" quickPicks={quickPicks} defaultValue="2026-12-22" />);
      await userEvent.click(calendarButton());
      expect(
        (await screen.findByRole("button", { name: "Tomorrow" })).getAttribute("aria-pressed"),
      ).toBe("true");
      expect(screen.getByRole("button", { name: "Today" }).getAttribute("aria-pressed")).toBe(
        "false",
      );
    });

    it("does not choose a chip whose date is outside max", async () => {
      const onValueChange = vi.fn();
      render(<Picker quickPicks={quickPicks} max="2026-12-23" onValueChange={onValueChange} />);
      await userEvent.click(calendarButton());
      await userEvent.click(await screen.findByRole("button", { name: "Next Monday" }));
      expect(onValueChange).not.toHaveBeenCalled();
    });
  });
});

describe("keyboard", () => {
  it("commits on Enter instead of submitting the form", async () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    const onValueChange = vi.fn();
    render(
      <form onSubmit={onSubmit}>
        <Picker locale="nl-BE" onValueChange={onValueChange} />
      </form>,
    );
    await userEvent.type(input(), "24/12/2026{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("2026-12-24");
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("opens with the keyboard and closes on Escape", async () => {
    render(<Picker locale="nl-BE" />);
    calendarButton().focus();
    await userEvent.keyboard("{Enter}");
    expect(await screen.findByRole("dialog", { name: "Choose a date" })).toBeTruthy();
    await vi.waitFor(() => expect(document.activeElement?.getAttribute("data-date")).toBe(TODAY));
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() =>
      expect(document.querySelector('[data-slot="date-picker-popup"]')).toBeNull(),
    );
  });
});

describe("axe", () => {
  it("passes closed, with an error and disabled", async () => {
    const { container } = render(
      <div>
        <Picker />
        <DatePicker label="Start" today={TODAY} error="Choose a date." />
        <DatePicker label="Locked" today={TODAY} disabled />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("passes open with chips", async () => {
    render(<Picker quickPicks={[{ label: "Today", date: TODAY }]} defaultOpen />);
    await screen.findByRole("dialog");
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("can fail: it reports an unnamed button next to the field", async () => {
    const { container } = render(
      <div>
        <Picker />
        <button type="button" />
      </div>,
    );
    expect((await axeViolations(container)).join("\n")).toMatch(/button-name/);
  });
});

describe("locale, confirmation and native form state (intent: a typed or chosen date is saved as the date shown)", () => {
  it("writes a Gregorian year where the locale's own calendar counts another", () => {
    expect(datePickerFormat("2026-02-01", "th-TH")).toBe("01/02/2026");
    expect(datePickerParse("01/02/2026", "th-TH")).toBe("2026-02-01");
  });

  it("keeps a date unchanged when an untouched field is tabbed through in th-TH", async () => {
    const onValueChange = vi.fn();
    render(<Picker locale="th-TH" defaultValue="2026-02-01" onValueChange={onValueChange} />);
    input().focus();
    await userEvent.tab();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(input().value).toBe("01/02/2026");
  });

  it("rewrites the shown date when the locale changes and keeps the stored date through blur", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Picker locale="en-US" defaultValue="2026-02-01" onValueChange={onValueChange} />,
    );
    expect(input().value).toBe("02/01/2026");
    rerender(<Picker locale="nl-BE" defaultValue="2026-02-01" onValueChange={onValueChange} />);
    expect(input().value).toBe("01/02/2026");
    input().focus();
    await userEvent.tab();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("keeps text being typed when the locale changes", async () => {
    const { rerender } = render(<Picker locale="en-US" />);
    await userEvent.type(input(), "3/4");
    rerender(<Picker locale="nl-BE" />);
    expect(input().value).toBe("3/4");
  });

  it("opens on the nearest allowed month when today lies after max", async () => {
    render(<Picker max="2026-09-15" />);
    await userEvent.click(calendarButton());
    expect(await screen.findByRole("grid", { name: "September 2026" })).toBeTruthy();
  });

  it("closes and returns focus when the day already chosen is chosen again, without a second change", async () => {
    const onValueChange = vi.fn();
    render(<Picker defaultValue="2026-12-09" onValueChange={onValueChange} />);
    await userEvent.click(calendarButton());
    await userEvent.click(await screen.findByRole("button", { name: /December 9, 2026/ }));
    expect(screen.queryByRole("grid")).toBeNull();
    await vi.waitFor(() => expect(document.activeElement).toBe(calendarButton()));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("does not submit a named value while disabled", () => {
    render(
      <form data-testid="f">
        <Picker name="due" disabled defaultValue="2026-12-09" />
      </form>,
    );
    expect(new FormData(screen.getByTestId<HTMLFormElement>("f")).get("due")).toBeNull();
  });

  it("fails native validation for a typed date that is not usable, and passes once it is", async () => {
    render(
      <form data-testid="f">
        <Picker name="due" required min="2026-12-01" />
      </form>,
    );
    const form = screen.getByTestId<HTMLFormElement>("f");
    await userEvent.type(input(), "01/01/2026");
    await userEvent.tab();
    expect(form.checkValidity()).toBe(false);
    await userEvent.clear(input());
    await userEvent.type(input(), "12/09/2026");
    await userEvent.tab();
    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).get("due")).toBe("2026-12-09");
  });
});

describe("drafts, composition and disabled popup (intent: typed text keeps its meaning; a disabled field chooses nothing)", () => {
  it("reads a half-typed date in the locale it was typed in after the locale changes", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<Picker locale="en-US" onValueChange={onValueChange} />);
    await userEvent.type(input(), "03/04/2026");
    rerender(<Picker locale="nl-BE" onValueChange={onValueChange} />);
    await userEvent.tab();
    expect(onValueChange).toHaveBeenLastCalledWith("2026-03-04");
    expect(input().value).toBe("04/03/2026");
  });

  it("keeps reading a draft in the locale it started in while typing continues in another", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<Picker locale="en-US" onValueChange={onValueChange} />);
    await userEvent.type(input(), "03/04/20");
    rerender(<Picker locale="nl-BE" onValueChange={onValueChange} />);
    await userEvent.type(input(), "26");
    await userEvent.tab();
    expect(onValueChange).toHaveBeenLastCalledWith("2026-03-04");
  });

  it("keeps a draft that means another date in its own locale when Enter follows a locale change", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Picker locale="en-US" defaultValue="2026-03-04" onValueChange={onValueChange} />,
    );
    await userEvent.clear(input());
    await userEvent.type(input(), "04/03/2026");
    rerender(<Picker locale="nl-BE" defaultValue="2026-03-04" onValueChange={onValueChange} />);
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("2026-04-03");
  });

  it("keeps a draft started without a locale prop in the runtime's locale when a locale arrives", async () => {
    const onValueChange = vi.fn();
    // The machine's default locale decides the day and month order, so the test pins it to en-US.
    const Real = Intl.DateTimeFormat;
    const pin = vi
      .spyOn(Intl, "DateTimeFormat")
      .mockImplementation(
        ((locales?: string | string[], options?: Intl.DateTimeFormatOptions) =>
          new Real(locales ?? "en-US", options)) as unknown as typeof Intl.DateTimeFormat,
      );
    try {
      const { rerender } = render(<Picker onValueChange={onValueChange} />);
      await userEvent.type(input(), "03/04/20");
      rerender(<Picker locale="nl-BE" onValueChange={onValueChange} />);
      await userEvent.type(input(), "26");
      await userEvent.tab();
      expect(onValueChange).toHaveBeenLastCalledWith("2026-03-04");
    } finally {
      pin.mockRestore();
    }
  });

  it("reads text typed after clearing in the current locale, not the cleared draft's", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<Picker locale="en-US" onValueChange={onValueChange} />);
    await userEvent.type(input(), "1");
    await userEvent.clear(input());
    rerender(<Picker locale="nl-BE" onValueChange={onValueChange} />);
    await userEvent.type(input(), "03/04/2026");
    await userEvent.tab();
    expect(onValueChange).toHaveBeenLastCalledWith("2026-04-03");
  });

  it("leaves Enter to the input method while text is being composed", async () => {
    const onValueChange = vi.fn();
    render(<Picker locale="nl-BE" onValueChange={onValueChange} />);
    await userEvent.type(input(), "21122026");
    fireEvent.keyDown(input(), { key: "Enter", isComposing: true });
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(onValueChange).toHaveBeenCalledWith("2026-12-21");
  });

  it("shows no calendar and chooses nothing while disabled, even when told to be open", () => {
    const onValueChange = vi.fn();
    render(
      <Picker
        disabled
        open
        quickPicks={[{ label: "Today", date: TODAY }]}
        onValueChange={onValueChange}
      />,
    );
    expect(screen.queryByRole("grid")).toBeNull();
    expect(screen.queryByRole("button", { name: "Today" })).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
