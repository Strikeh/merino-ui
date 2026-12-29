"use client";

import { Slider } from "./slider";

export function Volume() {
  return (
    <Slider
      label="Volume"
      showValue
      defaultValue={40}
      onValueChange={(value) => console.log(value)}
    />
  );
}

export function PriceRange() {
  return (
    <Slider
      label="Price"
      showValue
      thumbLabels={["Minimum price", "Maximum price"]}
      defaultValue={[20, 80]}
      min={0}
      max={200}
      step={5}
    />
  );
}
