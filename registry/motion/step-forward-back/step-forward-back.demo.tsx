import { useEffect, useRef, useState } from "react";
import "./step-forward-back.css";

const trigger =
  "inline-flex h-8 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)";
const steps = ["Account", "Profile", "Confirm"];

export function Demo() {
  const [step, setStep] = useState(0);
  const [travel, setTravel] = useState<"forward" | "back" | undefined>(undefined);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (travel) heading.current?.focus();
  }, [step, travel]);
  const go = (to: number): void => {
    setTravel(to > step ? "forward" : "back");
    setStep(to);
  };
  return (
    <div className="flex max-w-xs flex-col gap-3 text-ui-sm text-fg">
      <div className="overflow-hidden">
        <section
          key={step}
          data-merino-step
          data-demo-subject
          data-direction={travel}
          aria-label={"Step " + (step + 1)}
          className="rounded-card border border-hairline bg-surface p-4"
        >
          <h3 ref={heading} tabIndex={-1} className="font-medium outline-none">
            {steps[step]}
          </h3>
        </section>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={step === 0}
          className={trigger}
          onClick={() => go(step - 1)}
        >
          Back
        </button>
        <button
          type="button"
          data-demo-trigger
          disabled={step === steps.length - 1}
          className={trigger}
          onClick={() => go(step + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
