import { useEffect, useRef } from "react";
import { CodeEditor } from "./code-editor";

const source = `const billing = createClient({
  from: "invoices@YOUR_DOMAIN",
  replyTo: "support@YOUR_DOMAIN",
  key: "YOUR_API_KEY",
});`;

export const coverWidth = 448;

export function Cover() {
  const area = useRef<HTMLTextAreaElement>(null);
  // Fills the first domain the way a person does and leaves it, so the editor fills the second one.
  useEffect(() => {
    const box = area.current!;
    const at = box.value.indexOf("YOUR_DOMAIN");
    // Already filled: an effect can run twice.
    if (box.value.includes("example.com")) return;
    box.focus({ preventScroll: true });
    box.setSelectionRange(at, at + "YOUR_DOMAIN".length);
    box.ownerDocument.dispatchEvent(new Event("selectionchange"));
    box.ownerDocument.execCommand?.("insertText", false, "example.com");
    box.blur();
  }, []);
  return (
    <CodeEditor
      textareaRef={area}
      label="Invoice request"
      fileName="billing.ts"
      language="ts"
      defaultValue={source}
      places={[
        { name: "Domain", text: "YOUR_DOMAIN" },
        { name: "API key", text: "YOUR_API_KEY" },
      ]}
      className="w-[364px] [&_[data-slot=code-editor-box]]:shadow-ui-lg"
    />
  );
}
