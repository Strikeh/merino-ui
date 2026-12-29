"use client";

import { useEffect, useRef, useState } from "react";
import "./step-forward-back.css";

export function Wizard({ steps }: { steps: string[] }) {
  const [step, setStep] = useState(0);
  const [travel, setTravel] = useState<"forward" | "back">();
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    // The pressed button may be disabled by the move; hand focus to the new step instead.
    if (travel) panel.current?.focus();
  }, [step, travel]);
  const go = (to: number): void => {
    const next = Math.min(Math.max(to, 0), steps.length - 1);
    if (next === step) return;
    setTravel(next > step ? "forward" : "back");
    setStep(next);
  };
  return (
    <>
      <section ref={panel} tabIndex={-1} key={step} data-merino-step data-direction={travel}>
        {steps[step]}
      </section>
      <button type="button" disabled={step === 0} onClick={() => go(step - 1)}>
        Back
      </button>
      <button type="button" disabled={step === steps.length - 1} onClick={() => go(step + 1)}>
        Next
      </button>
    </>
  );
}
