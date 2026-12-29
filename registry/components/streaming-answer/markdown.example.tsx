"use client";

import { StreamingAnswer } from "./streaming-answer";

const text = "Send these first\n- Northwind, 41 days late\n- Fabrikam, 12 days late";

// Stands in for your Markdown renderer: a heading line, then list items.
function render(source: string) {
  const [title, ...rows] = source.split("\n");
  return (
    <>
      <p className="font-semibold">{title}</p>
      <ul className="list-disc ps-5">
        {rows.map((row) => (
          <li key={row}>{row.replace(/^- /, "")}</li>
        ))}
      </ul>
    </>
  );
}

export function Example() {
  return <StreamingAnswer status="done" text={text} renderText={render} />;
}
