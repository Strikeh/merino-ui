"use client";

import { Button } from "../button/button";
import { Indicator } from "./indicator";

type Values = Record<string, string | number | boolean>;

type Placement = "top-end" | "top-start" | "bottom-end" | "bottom-start";

const label = (count: number) => `${count} unread messages`;

/** The one count on a button the settings panel changes. */
export function Play({ values }: { values: Values }) {
  const count = Number(values.count);
  return (
    <Indicator
      count={count}
      label={label(count)}
      tone={values.tone as "accent" | "danger" | "success" | "neutral"}
      placement={values.placement as Placement}
      overlap={values.overlap as "rectangle" | "circle"}
    >
      <Button>Inbox</Button>
    </Indicator>
  );
}

const corner: Record<string, { cx: number; cy: number }> = {
  "top-start": { cx: 3.5, cy: 2.5 },
  "top-end": { cx: 14.5, cy: 2.5 },
  "bottom-start": { cx: 3.5, cy: 9.5 },
  "bottom-end": { cx: 14.5, cy: 9.5 },
};

/** Where the count sits: a box for the part and a dot in one of its corners. */
export function Sample({ value }: { value: string | number }) {
  return (
    <svg viewBox="0 0 18 12" className="h-3 w-4.5" fill="none" stroke="currentColor">
      <rect x="3.5" y="2.5" width="11" height="7" rx="1.5" />
      <circle {...corner[value]} r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function snippet(values: Values) {
  return {
    children: "<Button>Inbox</Button>",
    props: [`label="${label(Number(values.count))}"`],
    composite: {
      placement: (values.placement === "top-end"
        ? []
        : [["placement", String(values.placement)]]) as [string, string][],
    },
  };
}
