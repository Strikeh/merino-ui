import { DatePicker } from "./date-picker";

/** A fixed date: a baseline must not change with the day it is taken. */
const TODAY = "2026-12-21";

function offset(days: number) {
  return (today: string) => {
    const date = new Date(`${today}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  };
}

const quickPicks = [
  { label: "Today", date: offset(0) },
  { label: "Tomorrow", date: offset(1) },
  { label: "Next Monday", date: offset(7) },
];

/** `open` starts the first picker open, so a snapshot can capture it. */
export function Demo({ open }: { open?: boolean }) {
  return (
    <div className="grid min-h-[34rem] max-w-xl content-start gap-5">
      <DatePicker
        label="Due date"
        name="due"
        description="Type a date or choose one."
        locale="en-GB"
        today={TODAY}
        defaultValue="2026-12-24"
        quickPicks={quickPicks}
        defaultOpen={open === true}
      />
      <DatePicker label="Start date" locale="en-GB" today={TODAY} name="start" />
      <div className="grid gap-5 sm:grid-cols-3">
        <DatePicker
          label="Small"
          size="sm"
          locale="en-GB"
          today={TODAY}
          defaultValue="2026-12-01"
        />
        <DatePicker
          label="Medium"
          size="md"
          locale="en-GB"
          today={TODAY}
          defaultValue="2026-12-01"
        />
        <DatePicker
          label="Large"
          size="lg"
          locale="en-GB"
          today={TODAY}
          defaultValue="2026-12-01"
        />
      </div>
      <DatePicker label="Afhaaldatum" locale="nl-BE" today={TODAY} defaultValue="2026-12-24" />
      <DatePicker
        label="Deadline"
        locale="en-GB"
        today={TODAY}
        error="Choose a date in the future."
      />
      <DatePicker
        label="Locked date"
        locale="en-GB"
        today={TODAY}
        disabled
        defaultValue="2026-11-30"
      />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="date-picker-popup"]',
  hook: "--merino-sheet",
  property: "background-color",
  open: true,
};

const hidden = (name: string) => `input[type="hidden"][name="${name}"]`;
const input = '[data-slot="date-picker-input"]:focus';
const trigger = '[data-slot="date-picker-trigger"]:focus';

export const keyboardPath = [
  { press: "Tab", expectFocus: input },
  { press: "Tab", expectFocus: trigger },
  // The calendar opens on the value shown in the field.
  {
    press: "Enter",
    expectVisible: '[data-slot="date-picker-popup"]',
    expectFocus: '[data-date="2026-12-24"]:focus',
  },
  { press: "ArrowRight", expectFocus: '[data-date="2026-12-25"]:focus' },
  {
    press: "Enter",
    expectHidden: '[data-slot="date-picker-popup"]',
    expectFocus: trigger,
    expectAttr: { selector: hidden("due"), name: "value", value: "2026-12-25" },
  },
  { press: "Enter", expectVisible: '[data-slot="date-picker-popup"]' },
  { press: "Shift+Tab", expectFocus: '[data-slot="calendar-nav"][data-direction="next"]' },
  { press: "Shift+Tab", expectFocus: '[data-slot="calendar-nav"][data-direction="previous"]' },
  {
    press: "Shift+Tab",
    expectFocus: '[data-slot="date-picker-chip"]:has-text("Next Monday"):focus',
  },
  {
    press: "Enter",
    expectHidden: '[data-slot="date-picker-popup"]',
    expectFocus: trigger,
    expectAttr: { selector: hidden("due"), name: "value", value: "2026-12-28" },
  },
  // Digits typed into the second field are read in en-GB order: 31 December 2026.
  { press: "Tab", expectFocus: input },
  ...["3", "1", "1", "2", "2", "0", "2", "6"].map((press) => ({ press })),
  {
    press: "Tab",
    expectFocus: trigger,
    expectAttr: { selector: hidden("start"), name: "value", value: "2026-12-31" },
  },
];
