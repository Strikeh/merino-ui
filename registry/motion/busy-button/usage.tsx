"use client";

import "./busy-button.css";

export function SaveButton({ saving }: { saving: boolean }) {
  return (
    <button
      type="submit"
      data-merino-busy
      aria-busy={saving}
      aria-disabled={saving}
      onClick={(event) => {
        // aria-disabled alone does not stop a click, so a repeat press would submit twice.
        if (saving) event.preventDefault();
      }}
    >
      <span data-part="label">Save</span>
      <span data-part="dots" aria-hidden="true">
        <span data-part="dot" />
        <span data-part="dot" />
        <span data-part="dot" />
      </span>
    </button>
  );
}
