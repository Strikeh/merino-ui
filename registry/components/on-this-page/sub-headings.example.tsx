import { OnThisPage } from "./on-this-page";

export function Example() {
  return (
    <OnThisPage
      aria-label="Handbook contents"
      heading="In this handbook"
      items={[
        { id: "handbook-start", label: "Getting started" },
        { id: "handbook-accounts", label: "Accounts", level: 2 },
        { id: "handbook-billing", label: "Billing", level: 2 },
        { id: "handbook-help", label: "Getting help" },
      ]}
    />
  );
}
