"use client";

import { CodeBlock } from "./code-block";

type Values = Record<string, string | number | boolean>;

const code = `const total = lines.reduce((sum, line) =>
  sum + line.quantity * line.price, 0);
await send(invoice, { to: client.email });
`;

/** The one code block the settings panel changes. */
export function Play({ values }: { values: Values }) {
  return (
    <div className="w-full max-w-md">
      <CodeBlock
        fileName="invoice.ts"
        language="ts"
        code={code}
        lineNumbers={values.lineNumbers === true}
        copyable={values.copyable === true}
      />
    </div>
  );
}

export function snippet() {
  return { props: [`fileName="invoice.ts"`, "code={code}"] };
}
