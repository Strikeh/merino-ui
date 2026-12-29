import { Meter } from "./meter";

export function Example() {
  return (
    <div className="grid w-full max-w-md gap-4">
      <Meter label="Small" size="sm" value={40} />
      <Meter label="Medium" size="md" value={40} />
      <Meter label="Large" size="lg" value={40} />
    </div>
  );
}
