import { CodeEditor } from "./code-editor";

const log = Array.from(
  { length: 24 },
  (_, i) => `2026-03-02 09:${String(14 + i).padStart(2, "0")} invoice ${1040 + i} sent`,
).join("\n");

export function Example() {
  return (
    <CodeEditor label="Send log" fileName="send.log" readOnly maxRows={8} defaultValue={log} />
  );
}
