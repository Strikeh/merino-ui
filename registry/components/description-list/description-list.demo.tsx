import { DescriptionItem, DescriptionList } from "./description-list";

export function Demo() {
  return (
    <div className="flex max-w-2xl flex-col gap-10">
      <DescriptionList>
        <DescriptionItem label="Client">Acme Studio</DescriptionItem>
        <DescriptionItem label="Amount">€4,820.00</DescriptionItem>
        <DescriptionItem label="Due">23 Dec 2026</DescriptionItem>
        <DescriptionItem label="Status">Sent, not opened</DescriptionItem>
      </DescriptionList>
      <DescriptionList layout="stacked" columns={2} dividers>
        <DescriptionItem label="Billing contact">Ana Verbeke</DescriptionItem>
        <DescriptionItem label="Email">ana@studio.be</DescriptionItem>
        <DescriptionItem label="VAT number">BE 0712.345.678</DescriptionItem>
        <DescriptionItem label="Payment terms">30 days after invoice</DescriptionItem>
      </DescriptionList>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="description-list-label"]',
  hook: "--merino-fg-muted",
  property: "color",
};

export const keyboardPath = [
  { press: "Tab", expectHidden: '[data-slot="description-list"] :focus' },
];
