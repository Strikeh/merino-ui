import { Steps } from "./steps";

export function Example() {
  return (
    <Steps
      label="New invoice"
      orientation="vertical"
      current={2}
      steps={[
        { label: "Client", description: "Acme Studio", href: "#client" },
        { label: "Line items", description: "3 items, €1,240", href: "#items" },
        { label: "Review", description: "Check totals and tax" },
        { label: "Send", description: "Email or download" },
      ]}
    />
  );
}
