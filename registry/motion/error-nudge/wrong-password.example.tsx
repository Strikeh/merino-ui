"use client";

import { useState } from "react";
import "./error-nudge.css";

export function Example() {
  const [wrong, setWrong] = useState(false);
  return (
    <form
      className="flex max-w-xs flex-col gap-2 text-ui-sm"
      onSubmit={(event) => {
        event.preventDefault();
        setWrong(true);
      }}
    >
      <label className="flex flex-col gap-1">
        Password
        <input
          type="password"
          data-merino-nudge
          data-invalid={wrong ? "true" : undefined}
          aria-invalid={wrong}
          className="h-8 rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-2 pointer-coarse:min-h-(--merino-hit-min)"
        />
      </label>
      <p role="alert">{wrong ? "Wrong password." : ""}</p>
      <button
        type="submit"
        className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
      >
        Sign in
      </button>
    </form>
  );
}
