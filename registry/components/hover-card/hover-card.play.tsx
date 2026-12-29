"use client";

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  type HoverCardSide,
  type HoverCardSize,
} from "./hover-card";

type Values = Record<string, string | number | boolean>;

/** The trigger moves off centre for a side, since a card beside a centred one has no room. */
const roomFor: Record<string, string> = { left: "self-end", right: "self-start" };

/** The one card the settings panel changes. */
export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  const side = values.side as HoverCardSide;
  return (
    <div className={roomFor[side]}>
      <HoverCard open={values.open === true} onOpenChange={(open) => onChange("open", open)}>
        <HoverCardTrigger
          href="#mara-lindqvist"
          className="rounded-xs text-ui-base font-(--merino-weight-medium) text-fg underline underline-offset-2 pointer-coarse:inline-block pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:inset-y-[min(0px,(100%_-_var(--merino-hit-min))/2)]"
        >
          Mara Lindqvist
        </HoverCardTrigger>
        <HoverCardContent
          side={side}
          size={values.size as HoverCardSize}
          arrow={values.arrow === true}
        >
          <p className="font-(--merino-weight-medium)">Mara Lindqvist</p>
          <p className="text-ui-sm text-fg-muted">
            Design lead. Owns the Harbour redesign and replies within a day.
          </p>
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}

export function snippet() {
  return { children: "…" };
}
