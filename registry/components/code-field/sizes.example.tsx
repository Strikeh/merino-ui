import { CodeField } from "./code-field";

export function Example() {
  return (
    <div className="grid gap-4">
      <CodeField label="Small" size="sm" length={4} defaultValue="4829" />
      <CodeField label="Medium" size="md" length={4} defaultValue="4829" />
      <CodeField label="Large" size="lg" length={4} defaultValue="4829" />
    </div>
  );
}
