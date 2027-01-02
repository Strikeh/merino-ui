"use client";

import { CodeEditor } from "./code-editor";

type Values = Record<string, string | number | boolean>;

const samples: Record<string, { fileName: string; code: string }> = {
  ts: {
    fileName: "send-invoice.ts",
    code: `const billing = createClient({
  key: "YOUR_API_KEY",
});

// Days to pay
await billing.send({ id, due: 30 });`,
  },
  json: {
    fileName: "billing.json",
    code: `{
  "key": "YOUR_API_KEY",
  "daysToPay": 30,
  "paused": false
}`,
  },
  py: {
    fileName: "send_invoice.py",
    code: `billing = Client(key="YOUR_API_KEY")

# Days to pay
billing.send(invoice_id, due=30)`,
  },
};

const places = [{ name: "API key", text: "YOUR_API_KEY" }];

/** The one editor the settings panel changes. */
export function Play({ values }: { values: Values }) {
  const language = String(values.sample);
  const sample = samples[language] ?? samples.ts!;
  return (
    <div className="w-full max-w-md">
      <CodeEditor
        // A new editor for new code, so what was typed into the last one does not stay.
        key={`${language} ${values.content}`}
        label="Invoice request"
        fileName={sample.fileName}
        language={language}
        defaultValue={values.content === "empty" ? "" : sample.code}
        placeholder="Write or paste code"
        places={values.content === "empty" ? undefined : places}
        error={
          values.content === "error" ? { message: "This key has expired.", line: 2 } : undefined
        }
        lineNumbers={values.lineNumbers === true}
        wrap={values.wrap === true}
        colors={values.colors as "full" | "accent" | "ink"}
        readOnly={!!values.readOnly}
        maxRows={Number(values.maxRows) || undefined}
      />
    </div>
  );
}

export function snippet(values: Values) {
  return {
    props: [
      `label="Invoice request"`,
      `language="${values.sample}"`,
      ...(values.content === "empty"
        ? [`placeholder="Write or paste code"`]
        : ["defaultValue={code}", "places={places}"]),
      ...(values.content === "error"
        ? [`error={{ message: "This key has expired.", line: 2 }}`]
        : []),
    ],
  };
}
