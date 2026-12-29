import { PasswordField } from "./password-field";

export function Demo() {
  return (
    <div className="grid max-w-xl gap-y-6">
      <PasswordField
        label="New password"
        rules
        strength
        suggest
        defaultValue="Sunflowerfield7"
        defaultRevealed
      />
      <PasswordField
        label="Recovery password"
        rules
        strength
        defaultValue="Maple-Orbit-Canyon-Fern-27"
      />
      <div className="grid gap-5 sm:grid-cols-3">
        <PasswordField label="Small" size="sm" defaultValue="Juniper" />
        <PasswordField label="Medium" size="md" defaultValue="Juniper" />
        <PasswordField label="Large" size="lg" defaultValue="Juniper" />
      </div>
      <PasswordField
        label="Current password"
        defaultValue="harbor"
        error="That password does not match this account."
      />
      <PasswordField
        label="Admin password"
        defaultValue="locked-for-now"
        disabled
        description="Only the account owner can change it."
      />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="field"]:not([data-invalid]):not([disabled])',
  hook: "--merino-field-bg",
  property: "background-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="password-field-suggest"]' },
  { press: "Tab", expectFocus: 'input[value="Sunflowerfield7"]' },
  { press: "Tab", expectFocus: '[data-slot="password-field-copy"]' },
  {
    press: "Tab",
    expectFocus: '[data-slot="password-field-toggle"]',
  },
  {
    press: "Enter",
    expectAttr: { selector: 'input[value="Sunflowerfield7"]', name: "type", value: "password" },
  },
];
