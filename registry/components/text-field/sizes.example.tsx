import { TextField } from "./text-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <TextField label="Small" size="sm" defaultValue="Value" />
      <TextField label="Medium" size="md" defaultValue="Value" />
      <TextField label="Large" size="lg" defaultValue="Value" />
    </div>
  );
}
