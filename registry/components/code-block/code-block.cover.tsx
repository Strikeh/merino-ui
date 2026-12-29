import { CodeBlock } from "./code-block";

const source = `export function dueDate(sent: Date) {
  const due = new Date(sent);
  due.setDate(due.getDate() + 30);
  return due;
}`;

export const coverWidth = 448;

export function Cover() {
  return (
    <CodeBlock
      fileName="due-date.ts"
      language="ts"
      code={source}
      highlightLines={[3]}
      className="w-[364px] shadow-ui-lg"
    />
  );
}
