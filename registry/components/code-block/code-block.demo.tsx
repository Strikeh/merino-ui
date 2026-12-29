import { CodeBlock } from "./code-block";

const invoice = `const total = lines.reduce((sum, line) =>
  sum + line.quantity * line.price, 0);
await send(invoice, { to: client.email });
`;

export function Demo() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <CodeBlock fileName="invoice.ts" language="ts" code={invoice} highlightLines={[3]} />
      <CodeBlock
        code="pnpm dlx shadcn@latest add @merino-ui/code-block"
        label="Install command"
        lineNumbers={false}
      />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="code-block"]',
  hook: "--merino-surface-sunken",
  property: "background-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="copy-button"]' },
  { press: "Enter", expectVisible: '[data-slot="copy-button"][data-state]' },
];
