import { PasswordField } from "./password-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <PasswordField label="Small" size="sm" defaultValue="Juniper" />
      <PasswordField label="Medium" size="md" defaultValue="Juniper" />
      <PasswordField label="Large" size="lg" defaultValue="Juniper" />
    </div>
  );
}
