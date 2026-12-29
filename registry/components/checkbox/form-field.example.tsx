"use client";

import { useState, type FormEvent } from "react";
import { Checkbox, CheckboxGroup } from "./checkbox";

export function Example() {
  const [submitted, setSubmitted] = useState<string | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const topics = new FormData(event.currentTarget)
      .getAll("topics")
      .filter((topic) => typeof topic === "string");
    setSubmitted(topics.length > 0 ? topics.join(", ") : "no topics");
  }

  return (
    <form className="grid max-w-md gap-4" onSubmit={onSubmit}>
      <CheckboxGroup legend="Weekly digest topics" defaultValue={["releases"]}>
        <Checkbox
          name="topics"
          label="Releases"
          description="New versions and migration notes."
          value="releases"
        />
        <Checkbox
          name="topics"
          label="Tutorials"
          description="One worked example each week."
          value="tutorials"
        />
        <Checkbox name="topics" label="Events" value="events" disabled />
      </CheckboxGroup>
      <button
        type="submit"
        className="h-(--merino-control-h-md) w-fit cursor-pointer rounded-control bg-accent px-4 text-ui-base text-accent-fg outline-none focus-visible:shadow-(--merino-focus-ring) pointer-coarse:min-h-(--merino-hit-min)"
      >
        Save topics
      </button>
      {submitted ? (
        <p className="text-ui-sm text-fg-muted" role="status">
          Submitted: {submitted}.
        </p>
      ) : null}
    </form>
  );
}
