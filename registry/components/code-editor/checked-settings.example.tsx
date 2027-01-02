"use client";

import { useState } from "react";
import { CodeEditor } from "./code-editor";

const settings = `{
  "workspace": "North",
  "daysToPay": 30,
  "reminders": [7, 14]
}`;

/** Your own rules go here; the editor shows what they find. */
function check(text: string) {
  try {
    const { daysToPay } = JSON.parse(text) as { daysToPay?: unknown };
    if (typeof daysToPay !== "number") return "Set daysToPay to a number of days.";
    return undefined;
  } catch {
    return "This is not valid JSON.";
  }
}

export function Example() {
  const [value, setValue] = useState(settings);
  return (
    <CodeEditor
      label="Settings"
      fileName="workspace.json"
      language="json"
      value={value}
      onValueChange={setValue}
      error={check(value)}
    />
  );
}
