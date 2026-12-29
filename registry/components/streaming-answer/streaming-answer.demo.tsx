"use client";

import { useState } from "react";
import { StreamingAnswer, type AnswerStatus } from "./streaming-answer";

const full =
  "Three invoices are past due. The oldest is from Northwind, sent 41 days ago.\n\nI would send that reminder first.";

export function Demo() {
  const [status, setStatus] = useState<AnswerStatus>("done");
  const [failed, setFailed] = useState<AnswerStatus>("failed");
  return (
    <div className="grid max-w-xl gap-6">
      <StreamingAnswer
        status={status}
        text={status === "thinking" ? "" : full}
        onRetry={() => setStatus("thinking")}
      />
      <StreamingAnswer status="writing" text="Three invoices are past due. The oldest is from" />
      <StreamingAnswer status="thinking" text="" />
      <StreamingAnswer status="stopped" text="Three invoices are past due." />
      <StreamingAnswer status={failed} text="" onRetry={() => setFailed("thinking")} />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="streaming-answer"]',
  hook: "--merino-fg",
  property: "color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="copy-button"]' },
  { press: "Tab", expectFocus: '[data-slot="streaming-answer-retry"]' },
  {
    press: "Enter",
    expectVisible: '[data-state="thinking"]',
  },
];
