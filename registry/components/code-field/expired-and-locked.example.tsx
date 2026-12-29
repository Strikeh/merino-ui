import { CodeField } from "./code-field";

export function Example() {
  return (
    <div className="grid gap-4">
      <CodeField label="Backup code" defaultValue="482915" error="That code has expired." />
      <CodeField label="Old code" defaultValue="9021" length={4} disabled />
    </div>
  );
}
