import { Slider } from "./slider";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-6">
      <div className="flex h-40 justify-center">
        <Slider orientation="vertical" aria-label="Level" defaultValue={60} />
      </div>
      <Slider label="Storage used" showValue defaultValue={50} disabled />
    </div>
  );
}
