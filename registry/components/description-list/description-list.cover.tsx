import { Panel } from "../../covers/kit";
import { DescriptionItem, DescriptionList } from "./description-list";

export function Cover() {
  return (
    <Panel className="w-[288px]">
      <DescriptionList>
        <DescriptionItem label="Client">Acme Studio</DescriptionItem>
        <DescriptionItem label="Invoice">INV-0142</DescriptionItem>
        <DescriptionItem label="Due">23 December</DescriptionItem>
      </DescriptionList>
    </Panel>
  );
}
