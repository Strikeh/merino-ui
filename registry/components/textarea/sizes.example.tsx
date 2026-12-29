import { Textarea } from "./textarea";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <Textarea label="Small" size="sm" rows={2} defaultValue="Value" />
      <Textarea label="Medium" size="md" rows={2} defaultValue="Value" />
      <Textarea label="Large" size="lg" rows={2} defaultValue="Value" />
    </div>
  );
}
