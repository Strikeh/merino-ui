import { AnswerFeedback } from "./answer-feedback";

/** `open` starts with thumbs down chosen, so a snapshot can capture the reasons. */
export function Demo({ open }: { open?: boolean }) {
  return (
    <div className="max-w-md">
      <AnswerFeedback defaultValue={open ? "down" : null} />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="answer-feedback"]',
  hook: "--merino-fg",
  property: "color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[aria-label="Good answer"]' },
  { press: "ArrowRight", expectFocus: '[aria-label="Bad answer"]' },
  {
    press: "Enter",
    expectAttr: { selector: '[aria-label="Bad answer"]', name: "aria-expanded", value: "true" },
  },
  { press: "Tab", expectFocus: '[aria-label="What was wrong"] button' },
];
