import { Panel } from "../../covers/kit";
import { Slider } from "./slider";

export function Cover() {
  return (
    <Panel className="grid w-[284px] gap-5">
      <Slider label="Volume" showValue defaultValue={64} />
      <Slider
        label="Price"
        showValue
        thumbLabels={["Lowest price", "Highest price"]}
        defaultValue={[40, 140]}
        min={0}
        max={200}
      />
    </Panel>
  );
}
