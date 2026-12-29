"use client";

import { useState } from "react";
import { AnswerFeedback, type Rating } from "./answer-feedback";

export function Example() {
  const [rating, setRating] = useState<Rating | null>(null);
  return (
    <div className="grid max-w-md gap-2">
      <AnswerFeedback value={rating} onValueChange={setRating} />
      <button
        type="button"
        className="justify-self-start text-ui-sm text-accent-text underline underline-offset-4 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setRating(null)}
      >
        Clear the rating
      </button>
    </div>
  );
}
