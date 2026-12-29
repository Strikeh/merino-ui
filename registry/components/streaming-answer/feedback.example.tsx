import { AnswerFeedback } from "../answer-feedback/answer-feedback";
import { StreamingAnswer } from "./streaming-answer";

export function Example() {
  return (
    <div className="grid max-w-xl gap-1">
      <StreamingAnswer status="done" text="The meeting moved to Thursday at 10:00." />
      {/* The thumbs' glyphs line up with the text and the Copy button's. */}
      <AnswerFeedback className="[&_[data-slot=answer-feedback-thumbs]]:-ms-2" />
    </div>
  );
}
