"use client";

import { useState, type FormEvent } from "react";
import { Switch } from "./switch";

export function Example() {
  const [submitted, setSubmitted] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted(
      ["marketing", "security"].filter((name) => data.get(name) === "on").join(", ") || "nothing",
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-md gap-4">
      <Switch name="marketing" label="Product news" description="Release notes once a month." />
      <Switch
        name="security"
        label="Security alerts"
        description="Sign-ins from a new device."
        defaultChecked
      />
      <button
        type="submit"
        className="w-fit rounded-button border border-(--merino-control-edge) bg-piece shadow-ui-lift px-3 py-2 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
      >
        Save preferences
      </button>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {submitted ? `Subscribed to: ${submitted}` : "Nothing submitted yet."}
      </p>
    </form>
  );
}
