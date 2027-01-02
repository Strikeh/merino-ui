"use client";

import { useState, type FormEvent } from "react";
import { Button } from "../button/button";
import { CodeEditor } from "./code-editor";

export function Example() {
  const [status, setStatus] = useState("");

  function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const note = new FormData(event.currentTarget).get("note");
    if (typeof note !== "string") return;
    setStatus(`Saved ${note.split("\n").length} lines`);
  }

  return (
    <form onSubmit={saveNote} className="flex w-full flex-col items-start gap-3">
      <CodeEditor
        label="Release note"
        name="note"
        language="md"
        wrap
        lineNumbers={false}
        placeholder="What changed, in Markdown"
        defaultValue={`## 1.4\n\n- Reports open in about half the time, because **weekly totals** are counted once, when the week closes.\n- The export has a \`due\` column.`}
      />
      <Button type="submit" variant="primary" className="pointer-coarse:h-(--merino-hit-min)">
        Save note
      </Button>
      <p role="status" className="text-ui-sm text-fg-muted">
        {status}
      </p>
    </form>
  );
}
