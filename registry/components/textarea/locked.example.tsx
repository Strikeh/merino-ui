import { Textarea } from "./textarea";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <Textarea label="Internal note" defaultValue="Only support can edit this." disabled />
    </div>
  );
}
