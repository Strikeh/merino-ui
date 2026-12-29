import { DescriptionItem, DescriptionList } from "./description-list";

export function InvoiceFacts() {
  return (
    <DescriptionList>
      <DescriptionItem label="Client">Acme Studio</DescriptionItem>
      <DescriptionItem label="Due">23 Dec 2026</DescriptionItem>
    </DescriptionList>
  );
}
