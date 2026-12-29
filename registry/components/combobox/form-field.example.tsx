"use client";

import { Combobox } from "./combobox";

const timezones = [
  { value: "europe-lisbon", label: "Lisbon (UTC+0)" },
  { value: "europe-paris", label: "Paris (UTC+1)" },
  { value: "europe-athens", label: "Athens (UTC+2)", disabled: true },
  { value: "asia-tokyo", label: "Tokyo (UTC+9)" },
];

export function Example() {
  return (
    <form className="grid max-w-sm gap-4" onSubmit={(event) => event.preventDefault()}>
      <Combobox
        label="Time zone"
        name="timezone"
        options={timezones}
        defaultValue="europe-paris"
        size="lg"
        required
      />
    </form>
  );
}
