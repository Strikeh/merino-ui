import { TextField } from "./text-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <TextField
        label="Account id"
        defaultValue="A-1042"
        description="Contact support to change it."
        disabled
      />
    </div>
  );
}
