import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Calendar } from "./calendar";

/** A Monday. Every test pins "today" so none depends on the day it runs. */
const TODAY = "2026-12-21";

const dayButton = (iso: string) =>
  document.querySelector<HTMLButtonElement>(`[data-date="${iso}"]`) as HTMLButtonElement;
const focusedDate = () => document.activeElement?.getAttribute("data-date");
const title = () => document.querySelector('[data-slot="calendar-title"]')?.textContent;

describeContract({
  slot: "calendar",
  render: (props) => <Calendar today={TODAY} {...props} />,
});

describe("interaction", () => {
  it("chooses a day on click, uncontrolled, and marks it selected", async () => {
    const onValueChange = vi.fn();
    render(<Calendar today={TODAY} onValueChange={onValueChange} />);
    await userEvent.click(dayButton("2026-12-09"));
    expect(onValueChange).toHaveBeenCalledWith("2026-12-09");
    expect(dayButton("2026-12-09").hasAttribute("data-selected")).toBe(true);
    expect(dayButton("2026-12-09").closest("td")?.getAttribute("aria-selected")).toBe("true");
  });

  it("stays on the controlled date until the parent changes it", async () => {
    const onValueChange = vi.fn();
    render(<Calendar today={TODAY} value="2026-12-02" onValueChange={onValueChange} />);
    await userEvent.click(dayButton("2026-12-09"));
    expect(onValueChange).toHaveBeenCalledWith("2026-12-09");
    expect(dayButton("2026-12-02").hasAttribute("data-selected")).toBe(true);
    expect(dayButton("2026-12-09").hasAttribute("data-selected")).toBe(false);
  });

  it("shows the month of a date the parent sets from outside", async () => {
    function Host() {
      const [value, setValue] = useState<string | null>("2026-12-02");
      return (
        <>
          <button type="button" onClick={() => setValue("2027-03-15")}>
            Jump
          </button>
          <Calendar today={TODAY} value={value} onValueChange={setValue} />
        </>
      );
    }
    render(<Host />);
    expect(title()).toBe("December 2026");
    await userEvent.click(screen.getByRole("button", { name: "Jump" }));
    expect(title()).toBe("March 2027");
  });

  it("opens on the month of defaultFocusedDate when nothing is chosen", () => {
    render(<Calendar today={TODAY} defaultFocusedDate="2027-02-10" />);
    expect(title()).toBe("February 2027");
    expect(dayButton("2027-02-10").tabIndex).toBe(0);
  });

  it("does not choose an unavailable day", async () => {
    const onValueChange = vi.fn();
    render(
      <Calendar
        today={TODAY}
        min="2026-12-05"
        max="2026-12-25"
        isDateDisabled={(iso) => iso === "2026-12-10"}
        onValueChange={onValueChange}
      />,
    );
    for (const iso of ["2026-12-04", "2026-12-26", "2026-12-10"]) {
      await userEvent.click(dayButton(iso));
      expect(dayButton(iso).getAttribute("aria-disabled")).toBe("true");
    }
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(dayButton("2026-12-11"));
    expect(onValueChange).toHaveBeenCalledWith("2026-12-11");
  });

  it("starts the week on the locale's day: Monday for nl-BE, Sunday for en-US", () => {
    const { unmount } = render(<Calendar today={TODAY} locale="nl-BE" />);
    expect(document.querySelector("thead th")?.getAttribute("abbr")).toBe("maandag");
    unmount();
    render(<Calendar today={TODAY} locale="en-US" />);
    expect(document.querySelector("thead th")?.getAttribute("abbr")).toBe("Sunday");
  });

  it("draws the months side by side and keeps one set of arrows at the outer edges", () => {
    render(<Calendar today={TODAY} months={2} />);
    const titles = [...document.querySelectorAll('[data-slot="calendar-title"]')].map(
      (t) => t.textContent,
    );
    expect(titles).toEqual(["December 2026", "January 2027"]);
    expect(screen.getAllByRole("button", { name: /(Previous|Next) month/ })).toHaveLength(2);
  });

  it("draws a range band, marks and reports the pointer's day for a host that chooses ranges", async () => {
    const onDayPreview = vi.fn();
    render(
      <Calendar
        today={TODAY}
        value={null}
        range={{ start: "2026-12-08", end: "2026-12-11" }}
        marked={["2026-12-08", null]}
        onDayPreview={onDayPreview}
      />,
    );
    const band = [...document.querySelectorAll("[data-range]")].map((td) =>
      td.querySelector("[data-date]")?.getAttribute("data-date"),
    );
    expect(band).toEqual(["2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11"]);
    expect(dayButton("2026-12-08").hasAttribute("data-selected")).toBe(true);
    expect(dayButton("2026-12-09").closest("td")?.getAttribute("aria-selected")).toBe("true");
    expect(dayButton("2026-12-08").closest("td")?.hasAttribute("data-range-start")).toBe(true);
    await userEvent.hover(dayButton("2026-12-15"));
    expect(onDayPreview).toHaveBeenLastCalledWith("2026-12-15");
    await userEvent.unhover(dayButton("2026-12-15"));
    expect(onDayPreview).toHaveBeenLastCalledWith(null);
  });
});

describe("keyboard", () => {
  const start = (props: Record<string, unknown> = {}) => {
    render(<Calendar today={TODAY} defaultValue="2026-12-16" {...props} />);
    // The arrows come first in the tab order; the grid's one tab stop is the day under test.
    document.querySelector<HTMLElement>('[data-date][tabindex="0"]')?.focus();
  };

  it("makes the grid one tab stop on the chosen day", () => {
    start();
    expect(focusedDate()).toBe("2026-12-16");
    expect(document.querySelectorAll('[data-date][tabindex="0"]')).toHaveLength(1);
  });

  it("moves a day with Left and Right and a week with Up and Down", async () => {
    start();
    await userEvent.keyboard("{ArrowRight}");
    expect(focusedDate()).toBe("2026-12-17");
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(focusedDate()).toBe("2026-12-15");
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedDate()).toBe("2026-12-22");
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    expect(focusedDate()).toBe("2026-12-08");
  });

  it("moves a month with Page Down and Page Up, and a year with Shift", async () => {
    start({ defaultValue: "2026-01-31" });
    await userEvent.keyboard("{PageDown}");
    expect(focusedDate()).toBe("2026-02-28");
    expect(title()).toBe("February 2026");
    await userEvent.keyboard("{PageUp}");
    expect(focusedDate()).toBe("2026-01-28");
    await userEvent.keyboard("{Shift>}{PageDown}{/Shift}");
    expect(focusedDate()).toBe("2027-01-28");
  });

  it("jumps to the first and last day of the locale's week with Home and End", async () => {
    start({ locale: "nl-BE" });
    await userEvent.keyboard("{Home}");
    expect(focusedDate()).toBe("2026-12-14");
    await userEvent.keyboard("{End}");
    expect(focusedDate()).toBe("2026-12-20");
  });

  it("chooses the focused day with Enter and with Space", async () => {
    const onValueChange = vi.fn();
    start({ onValueChange });
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("2026-12-17");
    await userEvent.keyboard("{ArrowRight} ");
    expect(onValueChange).toHaveBeenLastCalledWith("2026-12-18");
  });

  it("stops focus at min and max", async () => {
    start({ min: "2026-12-14", max: "2026-12-18" });
    await userEvent.keyboard("{PageUp}");
    expect(focusedDate()).toBe("2026-12-14");
    await userEvent.keyboard("{PageDown}");
    expect(focusedDate()).toBe("2026-12-18");
  });

  it("mirrors Left and Right on a right-to-left page", async () => {
    document.documentElement.dir = "rtl";
    try {
      start();
      await userEvent.keyboard("{ArrowRight}");
      expect(focusedDate()).toBe("2026-12-15");
    } finally {
      document.documentElement.removeAttribute("dir");
    }
  });

  it("keeps a tab stop in the grid after the arrows change the month", async () => {
    start();
    await userEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(title()).toBe("January 2027");
    expect(document.querySelectorAll('[data-date][tabindex="0"]')).toHaveLength(1);
    expect(document.querySelector('[data-date][tabindex="0"]')?.getAttribute("data-date")).toBe(
      "2027-01-01",
    );
  });

  it("disables the arrows beyond min and max", () => {
    render(<Calendar today={TODAY} min="2026-12-01" max="2026-12-31" />);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Previous month" }).disabled).toBe(
      true,
    );
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Next month" }).disabled).toBe(
      true,
    );
  });
});

describe("axe", () => {
  it("passes with a chosen day, a disabled day and two months", async () => {
    const { container } = render(
      <Calendar
        today={TODAY}
        months={2}
        defaultValue="2026-12-16"
        isDateDisabled={(iso) => iso === "2026-12-10"}
      />,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("can fail: it reports a button without a name inside the calendar", async () => {
    const { container } = render(
      <div>
        <Calendar today={TODAY} />
        <button type="button" />
      </div>,
    );
    expect((await axeViolations(container)).join("\n")).toMatch(/button-name/);
  });
});

describe("limits, navigation focus and locale (intent: min and max hold, keys keep working, the grid is Gregorian)", () => {
  it("opens on the nearest chosen-able month when today lies after max, with a tab stop on an available day", () => {
    render(<Calendar today={TODAY} max="2026-09-15" />);
    expect(title()).toBe("September 2026");
    expect(document.querySelector('[data-date][tabindex="0"]')?.getAttribute("data-date")).toBe(
      "2026-09-15",
    );
  });

  it("opens on min when today lies before it", () => {
    render(<Calendar today={TODAY} min="2027-02-10" />);
    expect(title()).toBe("February 2027");
  });

  it("keeps focus on Next after the month changes, so Enter can go on", async () => {
    render(<Calendar today={TODAY} />);
    const next = screen.getByRole("button", { name: "Next month" });
    next.focus();
    await userEvent.keyboard("{Enter}");
    expect(title()).toBe("January 2027");
    expect(document.activeElement).toBe(next);
    await userEvent.keyboard("{Enter}");
    expect(title()).toBe("February 2027");
    expect(document.activeElement).toBe(next);
  });

  it("reports an activated day that is already chosen without calling onValueChange", async () => {
    const onValueChange = vi.fn();
    const onDayActivate = vi.fn();
    render(
      <Calendar
        today={TODAY}
        value="2026-12-09"
        onValueChange={onValueChange}
        onDayActivate={onDayActivate}
      />,
    );
    await userEvent.click(dayButton("2026-12-09"));
    expect(onDayActivate).toHaveBeenCalledWith("2026-12-09");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("labels a Gregorian grid with Gregorian years in a locale whose own calendar differs", () => {
    render(<Calendar today={TODAY} locale="th-TH" />);
    expect(title()).toContain("2026");
    expect(title()).not.toContain("2569");
  });

  it("keeps a host's own data-slot names on the parts", () => {
    render(<Calendar today={TODAY} host={{ slotNames: { day: "host-day", nav: "host-nav" } }} />);
    expect(document.querySelectorAll('[data-slot="host-day"]').length).toBe(31);
    expect(document.querySelectorAll('[data-slot="host-nav"]').length).toBe(2);
    expect(document.querySelector('[data-slot="calendar-day"]')).toBeNull();
  });
});
