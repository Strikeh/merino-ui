import type { ReactNode } from "react";
import { CodeBlock } from "./code-block";

const code = `export function dueDate(sent: Date, days = 30) {
  const due = new Date(sent);
  due.setDate(due.getDate() + days);
  return due;
}`;

// Stands in for your highlighter's output: each line as tokens with a kind. Map the kinds to
// Merino tokens so the colours follow the theme and the accent.
type Token = [kind: "keyword" | "name" | "number" | "plain", text: string];

const tokenClass: Record<Token[0], string> = {
  keyword: "text-accent-text",
  name: "text-info-text",
  number: "text-warning-text",
  plain: "",
};

const tokens: Token[][] = [
  [
    ["keyword", "export function "],
    ["name", "dueDate"],
    ["plain", "(sent: Date, days = "],
    ["number", "30"],
    ["plain", ") {"],
  ],
  [
    ["keyword", "  const "],
    ["plain", "due = "],
    ["keyword", "new "],
    ["name", "Date"],
    ["plain", "(sent);"],
  ],
  [
    ["plain", "  due."],
    ["name", "setDate"],
    ["plain", "(due."],
    ["name", "getDate"],
    ["plain", "() + days);"],
  ],
  [
    ["keyword", "  return "],
    ["plain", "due;"],
  ],
  [["plain", "}"]],
];

const lines: ReactNode[] = tokens.map((line, row) => (
  <span key={row}>
    {line.map(([kind, text], index) => (
      <span key={index} className={tokenClass[kind]}>
        {text}
      </span>
    ))}
  </span>
));

export function Example() {
  return <CodeBlock fileName="due-date.ts" language="ts" code={code} lines={lines} />;
}
