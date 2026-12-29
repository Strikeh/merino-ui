import { CodeBlock } from "./code-block";

const changes = [
  " export const invoiceDefaults = {",
  '-  currency: "USD",',
  "-  dueInDays: 14,",
  '+  currency: "EUR",',
  "+  dueInDays: 30,",
  "   reminders: true,",
  " };",
];

// The plus and minus signs carry the change; colour only repeats it.
const colour: Record<string, string> = { "+": "text-success-text", "-": "text-danger-text" };

export function Example() {
  return (
    <CodeBlock
      fileName="invoice-defaults.ts"
      code={changes.join("\n")}
      lines={changes.map((line, index) => (
        <span key={index} className={colour[line.charAt(0)]}>
          {line}
        </span>
      ))}
      lineNumbers={false}
      copyable={false}
    />
  );
}
