"use client";

import { Radio, RadioGroup } from "./radio-group";

export function PlanPicker() {
  return (
    <RadioGroup legend="Plan" defaultValue="team" onValueChange={(plan) => console.log(plan)}>
      <Radio value="free" label="Free" description="For a single project." />
      <Radio value="team" label="Team" description="Up to ten people." />
    </RadioGroup>
  );
}
