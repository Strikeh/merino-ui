"use client";

import { useEffect, useState } from "react";
import { ModelPicker, type Effort } from "../model-picker/model-picker";
import { PromptField } from "../prompt-field/prompt-field";
import { StreamingAnswer, type AnswerStatus } from "./streaming-answer";

const models = [
  { id: "swift", name: "Swift", note: "Short answers, right away" },
  { id: "thorough", name: "Thorough", note: "Works through long documents" },
];

const reply =
  "Here is a first draft. Thank you for your time on Friday. I have attached the two options we discussed, with their prices.";

interface Turn {
  prompt: string;
  answer: string;
  status: AnswerStatus;
}

export function Example() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [effort, setEffort] = useState<Effort>("medium");
  const last = turns.at(-1);
  const busy = last?.status === "thinking" || last?.status === "writing";

  const update = (change: (turn: Turn) => Turn) =>
    setTurns((list) => list.map((turn, i) => (i === list.length - 1 ? change(turn) : turn)));

  // Stands in for your stream: a few words at a time.
  useEffect(() => {
    if (!busy) return;
    const nextPiece = setTimeout(
      () =>
        update((turn) => {
          const words = reply.split(" ");
          const count = turn.answer === "" ? 3 : turn.answer.split(" ").length + 3;
          const answer = words.slice(0, count).join(" ");
          return { ...turn, answer, status: count >= words.length ? "done" : "writing" };
        }),
      160,
    );
    return () => clearTimeout(nextPiece);
  });

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      {turns.map((turn, index) => (
        <div key={index} className="flex flex-col gap-3">
          <p className="self-end rounded-card bg-surface-sunken px-3 py-2 text-ui-base">
            {turn.prompt}
          </p>
          <StreamingAnswer
            status={turn.status}
            text={turn.answer}
            onRetry={
              index === turns.length - 1
                ? () => update((t) => ({ ...t, answer: "", status: "thinking" }))
                : undefined
            }
          />
        </div>
      ))}
      <PromptField
        busy={busy}
        onStop={() => update((turn) => ({ ...turn, status: "stopped" }))}
        onSubmit={(prompt) =>
          setTurns((list) => [...list, { prompt, answer: "", status: "thinking" }])
        }
        tools={<ModelPicker models={models} effort={effort} onEffortChange={setEffort} />}
      />
    </div>
  );
}
