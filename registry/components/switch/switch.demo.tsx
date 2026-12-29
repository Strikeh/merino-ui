import { Switch } from "./switch";

export function Demo() {
  return (
    <div className="grid max-w-md gap-5">
      <Switch
        label="Email notifications"
        description="Get a summary every morning."
        defaultChecked
      />
      <Switch label="Weekly digest" />
      <Switch label="Beta features" disabled />
      <Switch label="Billing alerts" disabled defaultChecked />
      <Switch aria-label="Dark mode" defaultChecked />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="switch"][data-checked]:not([data-disabled])',
  hook: "--merino-track-on",
  property: "background-color",
  accent: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="switch"]' },
  {
    press: "Space",
    expectAttr: { selector: '[data-slot="switch"]', name: "aria-checked", value: "false" },
  },
];
