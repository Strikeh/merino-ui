import { Panel } from "../../covers/kit";
import { Textarea } from "./textarea";

export function Cover() {
  return (
    <Panel className="w-[288px]">
      <Textarea
        label="Message"
        defaultValue="Hi Nadia, the new pages are ready to review."
        rows={3}
        maxLength={280}
        showCount
      />
    </Panel>
  );
}
