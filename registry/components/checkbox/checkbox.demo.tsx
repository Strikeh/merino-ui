import { Checkbox, CheckboxGroup } from "./checkbox";

export function Demo() {
  return (
    <div className="grid max-w-md gap-5">
      <Checkbox
        label="Accept the terms"
        description="You can withdraw your consent at any time."
        defaultChecked
      />
      <Checkbox label="Send me product updates" />
      <Checkbox label="Select all rows" indeterminate />
      <Checkbox label="Agree to the policy" invalid />
      <Checkbox label="Unavailable" disabled />
      <Checkbox label="Locked on" disabled defaultChecked />
      <CheckboxGroup legend="Notify me by" defaultValue={["email"]}>
        <Checkbox label="Email" value="email" />
        <Checkbox label="Text message" value="sms" />
        <Checkbox label="Push" value="push" />
      </CheckboxGroup>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="checkbox"][data-checked]:not([data-disabled])',
  hook: "--merino-accent",
  property: "background-color",
  accent: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="checkbox"]' },
  {
    press: "Space",
    expectAttr: { selector: '[data-slot="checkbox"]', name: "aria-checked", value: "false" },
  },
];
