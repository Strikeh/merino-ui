"use client";

import { useEffect, useState } from "react";
import { Progress } from "./progress";

export function Example() {
  const [step, setStep] = useState<"waiting" | "running" | "done">("waiting");
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    if (step === "waiting") {
      const id = setTimeout(() => setStep("running"), 800);
      return () => clearTimeout(id);
    }
    if (step === "running") {
      const id = setInterval(() => {
        setPercent((p) => {
          if (p >= 100) {
            setStep("done");
            return 100;
          }
          return p + 20;
        });
      }, 400);
      return () => clearInterval(id);
    }
  }, [step]);

  return (
    <div className="max-w-md">
      <Progress
        label={
          step === "waiting"
            ? "Contacting the server"
            : step === "done"
              ? "Backup complete"
              : "Backing up photos"
        }
        value={step === "waiting" ? null : percent}
        tone={step === "done" ? "success" : "accent"}
        showValue
      />
    </div>
  );
}
