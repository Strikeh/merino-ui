"use client";

import { useState } from "react";
import { Checkbox, CheckboxGroup } from "../checkbox/checkbox";
import { Field } from "./field";

export function Example() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <Field
      group
      label="Notify me about"
      description="Choose where updates reach you."
      error={value.length === 0 ? "Pick at least one." : undefined}
    >
      <CheckboxGroup value={value} onValueChange={setValue}>
        <Checkbox value="shipping" label="Shipping updates" />
        <Checkbox value="offers" label="Offers and news" />
        <Checkbox value="receipts" label="Receipts" />
      </CheckboxGroup>
    </Field>
  );
}
