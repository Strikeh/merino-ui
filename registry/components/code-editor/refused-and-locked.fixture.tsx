"use client";

import { CodeEditor } from "./code-editor";

/** For apps/playground/e2e/glass.spec.ts: an editor that is locked and has an error at once. */
export function Example() {
  return (
    <div className="w-full max-w-md">
      <CodeEditor
        label="Invoice request"
        defaultValue="{"
        error={{ message: "This key has expired.", line: 1 }}
        disabled
      />
    </div>
  );
}
