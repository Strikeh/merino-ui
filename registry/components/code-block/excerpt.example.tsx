import { CodeBlock } from "./code-block";

const excerpt = `  if (invoice.status === "paid") return;
  const days = daysBetween(invoice.due, today);
  if (days > 14) await sendReminder(invoice);`;

export function Example() {
  return (
    <CodeBlock
      fileName="reminders.ts"
      language="ts"
      code={excerpt}
      startLine={41}
      highlightLines={[42, 43]}
    />
  );
}
