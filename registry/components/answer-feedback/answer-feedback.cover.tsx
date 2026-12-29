import { Panel } from "../../covers/kit";
import { AnswerFeedback } from "./answer-feedback";

export const coverWidth = 416;

export function Cover() {
  return (
    <Panel className="w-[320px] p-3">
      <AnswerFeedback defaultValue="down" reasons={["Wrong facts", "Too long", "Too vague"]} />
    </Panel>
  );
}
