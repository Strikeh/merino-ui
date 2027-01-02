"use client";

import { useState } from "react";
import { Checkbox, CheckboxGroup } from "../checkbox/checkbox";
import { Radio, RadioGroup } from "../radio-group/radio-group";
import { Field, FieldControl } from "./field";

export function Demo() {
  const [channels, setChannels] = useState<string[]>([]);
  return (
    <div className="grid max-w-xl gap-6">
      <Field
        label="Notify me by"
        group
        description="You can change this in settings."
        error={channels.length === 0 ? "Pick at least one." : undefined}
      >
        <CheckboxGroup value={channels} onValueChange={setChannels}>
          <Checkbox value="email" label="Email" />
          <Checkbox value="text" label="Text message" />
        </CheckboxGroup>
      </Field>
      <Field group required label="Plan" description="Billed yearly.">
        <RadioGroup defaultValue="team">
          <Radio value="solo" label="Solo" />
          <Radio value="team" label="Team" />
        </RadioGroup>
      </Field>
      <Field label="Delivery date" description="We deliver on weekdays.">
        <FieldControl
          render={<input type="date" defaultValue="2026-12-01" />}
          className="h-(--merino-control-h-md) rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) px-(--merino-control-px-md) text-fg shadow-(--merino-field-shadow) data-invalid:border-(--merino-danger-mark,var(--merino-danger)) pointer-coarse:min-h-(--merino-hit-min)"
        />
      </Field>
      <Field label="Account id" disabled description="Contact support to change it.">
        <FieldControl
          render={<input defaultValue="A-1042" />}
          className="h-(--merino-control-h-md) rounded-control border border-(--merino-control-edge) bg-fill px-(--merino-control-px-md) text-fg-disabled pointer-coarse:min-h-(--merino-hit-min)"
        />
      </Field>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="field-label"]',
  hook: "--merino-fg",
  property: "color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: 'input[type="checkbox"], [role="checkbox"]' },
];
