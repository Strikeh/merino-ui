import { AnswerFeedback, type Feedback } from "./answer-feedback";

export function RateAnswer({ save }: { save: (feedback: Feedback) => void }) {
  return <AnswerFeedback onSubmit={save} />;
}
