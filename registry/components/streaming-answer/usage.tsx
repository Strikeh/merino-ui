import { StreamingAnswer, type AnswerStatus } from "./streaming-answer";

export function Answer({
  status,
  text,
  retry,
}: {
  status: AnswerStatus;
  text: string;
  retry: () => void;
}) {
  return <StreamingAnswer status={status} text={text} onRetry={retry} />;
}
