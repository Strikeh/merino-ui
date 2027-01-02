import { CodeEditor } from "./code-editor";

const invoice = `import { createClient } from "./billing";

const billing = createClient({
  key: "YOUR_API_KEY",
  from: "invoices@YOUR_DOMAIN",
});

// Days to pay
export const sendInvoice = (id: string) =>
  billing.send({ id, due: 30, replyTo: "support@YOUR_DOMAIN" });`;

const settings = `{
  "currency": "EUR",
  "daysToPay": 14
  "paused": false
}`;

export function Demo() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <CodeEditor
        label="Invoice request"
        fileName="send-invoice.ts"
        language="ts"
        defaultValue={invoice}
        places={[
          { name: "API key", text: "YOUR_API_KEY" },
          { name: "Domain", text: "YOUR_DOMAIN" },
        ]}
      />
      <CodeEditor
        label="Settings"
        fileName="account.json"
        language="json"
        defaultValue={settings}
        error={{ message: "A comma is missing at the end of this line.", line: 3 }}
      />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="code-editor-box"]',
  hook: "--merino-fill",
  property: "background-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="copy-button"]' },
  { press: "Tab", expectFocus: '[data-slot="code-editor-text"]' },
  { press: "Tab", expectFocus: '[data-slot="code-editor-text"]' },
  { press: "Tab", expectFocus: '[data-slot="code-editor-place"]' },
];
