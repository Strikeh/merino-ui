import { PromptField } from "./prompt-field";

export function AskBox({
  answering,
  ask,
  stop,
}: {
  answering: boolean;
  ask: (prompt: string) => void;
  stop: () => void;
}) {
  return <PromptField busy={answering} onSubmit={ask} onStop={stop} />;
}
