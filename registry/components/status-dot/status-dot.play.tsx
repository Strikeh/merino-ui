"use client";

import { StatusDot, type StatusDotTone } from "./status-dot";

type Values = Record<string, string | number | boolean>;

/** What a service in each tone is said to be, so the word and the colour agree. */
const state: Record<StatusDotTone, string> = {
  neutral: "Paused",
  success: "Operational",
  warning: "Degraded",
  danger: "Outage",
};

/** The one status dot the settings panel changes, beside the word it stands for. */
export function Play({ values }: { values: Values }) {
  const tone = values.tone as StatusDotTone;
  return (
    <span className="flex items-center gap-2 text-ui-base text-fg">
      <StatusDot tone={tone} label={state[tone]} />
      <span aria-hidden="true">{state[tone]}</span>
    </span>
  );
}

export function snippet(values: Values) {
  return { props: [`label="${state[values.tone as StatusDotTone]}"`] };
}
