import { Panel } from "../../covers/kit";
import { Checkbox, CheckboxGroup } from "./checkbox";

export const coverWidth = 304;

export function Cover() {
  return (
    <Panel className="w-[222px]">
      <CheckboxGroup legend="Send me" defaultValue={["news", "receipts"]}>
        <Checkbox label="Product news" value="news" />
        <Checkbox label="Receipts" value="receipts" />
        <Checkbox label="Weekly tips" value="tips" />
      </CheckboxGroup>
    </Panel>
  );
}
