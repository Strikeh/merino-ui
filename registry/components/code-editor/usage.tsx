"use client";

import { useState } from "react";
import { CodeEditor } from "./code-editor";

export function RequestEditor({ source }: { source: string }) {
  const [code, setCode] = useState(source);
  return (
    <CodeEditor
      label="Invoice request"
      fileName="send-invoice.ts"
      language="ts"
      value={code}
      onValueChange={setCode}
      places={[{ name: "API key", text: "YOUR_API_KEY" }]}
    />
  );
}
