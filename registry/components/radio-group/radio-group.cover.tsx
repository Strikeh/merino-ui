import { Panel } from "../../covers/kit";
import { Radio, RadioGroup } from "./radio-group";

export function Cover() {
  return (
    <Panel className="w-[256px]">
      <RadioGroup legend="Send the invoice" defaultValue="monthly">
        <Radio value="weekly" label="Every week" />
        <Radio value="monthly" label="Every month" description="On the first working day." />
      </RadioGroup>
    </Panel>
  );
}
