import { Panel } from "../../covers/kit";
import { StreamingAnswer } from "./streaming-answer";

export const coverWidth = 352;
export const drawingPart = '[class*="shadow-ui-lg"]';

export function Cover() {
  return (
    <Panel className="w-[270px]">
      <StreamingAnswer
        status="writing"
        text="Three invoices are past due. The oldest went to Northwind"
      />
    </Panel>
  );
}
