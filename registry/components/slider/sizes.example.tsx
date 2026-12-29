import { Slider } from "./slider";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-6">
      <Slider label="Small" size="sm" defaultValue={30} />
      <Slider label="Medium" size="md" defaultValue={50} />
      <Slider label="Large" size="lg" defaultValue={65} />
    </div>
  );
}
