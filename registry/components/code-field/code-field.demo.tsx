import { CodeField } from "./code-field";

export function Demo() {
  return (
    <div className="grid max-w-xl gap-6">
      <CodeField
        label="Verification code"
        description="Enter the six digits we texted to your phone."
      />
      <CodeField label="Invite code" length={4} validationType="alphanumeric" defaultValue="K7" />
      <div className="grid gap-5 sm:grid-cols-3">
        <CodeField label="Small" size="sm" length={3} defaultValue="123" />
        <CodeField label="Medium" size="md" length={3} defaultValue="123" />
        <CodeField label="Large" size="lg" length={3} defaultValue="123" />
      </div>
      <CodeField label="Backup code" defaultValue="482915" error="That code has expired." />
      <CodeField label="Old code" disabled defaultValue="9021" length={4} />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="code-field-box"]:not([disabled]):not([data-invalid])',
  hook: "--merino-field-bg",
  property: "background-color",
};

export const keyboardPath = [{ press: "Tab", expectFocus: '[data-slot="code-field-box"]' }];
