import { DescriptionItem, DescriptionList } from "./description-list";

export function Example() {
  return (
    <DescriptionList layout="stacked" columns={2} dividers className="max-w-2xl">
      <DescriptionItem label="Full name">Tom De Smet</DescriptionItem>
      <DescriptionItem label="Role">Member</DescriptionItem>
      <DescriptionItem label="Email">tom@studio.be</DescriptionItem>
      <DescriptionItem label="Joined">4 March 2025</DescriptionItem>
      <DescriptionItem label="Time zone">Brussels (UTC+1)</DescriptionItem>
      <DescriptionItem label="Two-step sign-in">On, with an authenticator app</DescriptionItem>
    </DescriptionList>
  );
}
