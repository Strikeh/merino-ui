import { TimeField } from "./time-field";

/** `open` starts the first list open, so a snapshot can capture it. */
export function Demo({ open }: { open?: boolean }) {
  return (
    <div className="grid min-h-96 max-w-xl content-start gap-5">
      <TimeField
        label="Start time"
        name="start"
        locale="en-GB"
        defaultValue="09:30"
        description="Type 930 or pick from the list."
        defaultOpen={open === true}
      />
      <TimeField label="Appointment" locale="en-US" step={30} defaultValue="14:30" />
      <div className="grid gap-5 sm:grid-cols-3">
        <TimeField label="Small" size="sm" locale="en-GB" defaultValue="08:00" />
        <TimeField label="Medium" size="md" locale="en-GB" defaultValue="08:00" />
        <TimeField label="Large" size="lg" locale="en-GB" defaultValue="08:00" />
      </div>
      <TimeField
        label="End time"
        name="end"
        locale="en-GB"
        error="Choose a time after the start."
      />
      <TimeField label="Locked time" locale="en-GB" defaultValue="17:00" disabled />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="time-field-popup"]',
  hook: "--merino-sheet",
  property: "background-color",
  open: true,
};

const hidden = (name: string) => `input[name="${name}"]`;

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="time-field-input"]' },
  // Typed digits are read as a time: 1745 is 17:45.
  { press: "Control+a" },
  ...["1", "7", "4", "5"].map((press) => ({ press })),
  {
    press: "Enter",
    expectAttr: { selector: hidden("start"), name: "value", value: "17:45" },
  },
  // Text that is not a time clears the value and shows the error.
  { press: "Control+a" },
  ...["x", "y", "z"].map((press) => ({ press })),
  {
    press: "Enter",
    expectVisible: '[data-slot="time-field-error"]',
    expectAttr: { selector: hidden("start"), name: "value", value: "" },
  },
  { press: "Escape", expectHidden: '[data-slot="time-field-popup"]' },
];
