"use client";

import { useState } from "react";
import { AnswerFeedback, type Feedback } from "./answer-feedback";

export function Example() {
  const [last, setLast] = useState<Feedback | null>(null);
  return (
    <div className="grid max-w-md gap-2">
      <AnswerFeedback
        label="Rate this translation"
        reasons={["Wrong tone", "Mistranslated", "Left words out"]}
        onSubmit={setLast}
      />
      <p className="text-ui-sm text-fg-muted">
        {last ? `Saved: ${[last.rating, ...last.reasons].join(", ")}` : "Nothing sent yet."}
      </p>
    </div>
  );
}
