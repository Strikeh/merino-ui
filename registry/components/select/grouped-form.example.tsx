"use client";

import { useState, type FormEvent } from "react";
import { Select } from "./select";

const timezones = [
  {
    label: "Europe",
    options: [
      { value: "Europe/Brussels", label: "Brussels (UTC+1)" },
      { value: "Europe/Lisbon", label: "Lisbon (UTC+0)" },
    ],
  },
  {
    label: "Asia",
    options: [
      { value: "Asia/Tokyo", label: "Tokyo (UTC+9)" },
      { value: "Asia/Kolkata", label: "Kolkata (UTC+5:30)" },
    ],
  },
];

export function Example() {
  const [submitted, setSubmitted] = useState<string | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const zone = new FormData(event.currentTarget).get("timezone");
    setSubmitted(typeof zone === "string" ? zone : "none");
  }

  return (
    <form className="grid max-w-sm gap-3" onSubmit={onSubmit}>
      <Select
        label="Report time zone"
        name="timezone"
        size="lg"
        options={timezones}
        defaultValue="Europe/Lisbon"
      />
      <button
        type="submit"
        className="h-(--merino-control-h-md) w-fit cursor-pointer rounded-control bg-accent px-4 text-ui-base text-accent-fg outline-none focus-visible:shadow-(--merino-focus-ring) pointer-coarse:min-h-(--merino-hit-min)"
      >
        Save time zone
      </button>
      {submitted ? (
        <p className="text-ui-sm text-fg-muted" role="status">
          Submitted timezone={submitted}.
        </p>
      ) : null}
    </form>
  );
}
