import { Calendar } from "./calendar";

/** A fixed date: a baseline must not change with the day it is taken. */
const TODAY = "2026-12-21";

function closedOnWeekend(iso: string) {
  return [0, 6].includes(new Date(`${iso}T00:00:00Z`).getUTCDay());
}

export function Demo() {
  return (
    <div className="grid max-w-xl content-start gap-6">
      <Calendar today={TODAY} defaultValue="2026-12-16" aria-label="Delivery day" />
      <Calendar
        today={TODAY}
        locale="nl-BE"
        defaultValue="2026-12-24"
        min="2026-12-08"
        max="2027-01-20"
        isDateDisabled={closedOnWeekend}
        aria-label="Leveringsdag"
      />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="calendar-day"][data-selected]',
  hook: "--merino-accent",
  property: "background-color",
  accent: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="calendar-nav"][data-direction="previous"]' },
  { press: "Tab", expectFocus: '[data-slot="calendar-nav"][data-direction="next"]' },
  // Next keeps focus after it changes the month, so a second press would still land on it.
  { press: "Enter", expectFocus: '[data-slot="calendar-nav"][data-direction="next"]' },
  // The grid's one tab stop moves to the first day of the month now shown.
  { press: "Tab", expectFocus: '[data-date="2027-01-01"]:focus' },
  { press: "ArrowRight", expectFocus: '[data-date="2027-01-02"]:focus' },
  { press: "PageUp", expectFocus: '[data-date="2026-12-02"]:focus' },
  {
    press: "Enter",
    expectAttr: { selector: '[data-date="2026-12-02"]', name: "data-selected", value: "" },
  },
];
