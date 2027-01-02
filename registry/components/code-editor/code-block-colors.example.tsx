import { CodeBlock } from "../code-block/code-block";
import { codeClass, colorLines } from "./code-reader";

const source = `// Days to pay, counted from the day it was sent
export function dueDate(sent: Date) {
  const due = new Date(sent);
  due.setDate(due.getDate() + 30);
  return due;
}`;

export function Example() {
  const lines = colorLines(source, "ts").map((tokens) =>
    tokens.map(([kind, text], index) => (
      <span key={index} className={codeClass[kind]}>
        {text}
      </span>
    )),
  );
  return <CodeBlock fileName="due-date.ts" code={source} lines={lines} />;
}
