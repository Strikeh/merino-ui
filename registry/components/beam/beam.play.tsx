"use client";

import type { ReactNode, Ref } from "react";
import { cn } from "@merino-ui/core";
import { Beam, BeamPoint, type BeamActions, type BeamProps } from "./beam";

/* The settings preview; its scene is also what the demo and the cover show. */

const icons = {
  files:
    "M5.5 2.8h5.7L15 6.6v9a1.6 1.6 0 0 1-1.6 1.6H5.5a1.6 1.6 0 0 1-1.6-1.6V4.4a1.6 1.6 0 0 1 1.6-1.6zM11 3v3.8h3.8",
  notes: "M4 5.5h12M4 10h12M4 14.5h7",
  code: "m6.8 6-4 4 4 4M13.2 6l4 4-4 4",
  assistant:
    "M3.5 5.5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-3.5 3v-3a2 2 0 0 1-2-2zM7 7h6M7 10h3.5",
  you: "M10 10a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM3.8 16.8c.6-3.3 3-5 6.2-5s5.6 1.7 6.2 5",
};

export function Icon({ name, className }: { name: keyof typeof icons; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-5 flex-none", className)}
    >
      <path d={icons[name]} />
    </svg>
  );
}

export const chip =
  "flex min-h-12 items-center gap-2.5 rounded-card border border-border bg-surface-raised px-3.5 text-ui-base font-medium text-fg shadow-ui-sm";

export const sampleLinks = [
  { from: "files", to: "assistant" },
  { from: "notes", to: "assistant" },
  { from: "code", to: "assistant" },
  { from: "assistant", to: "you" },
];

function Source({ id, label }: { id: "files" | "notes" | "code"; label: string }) {
  return (
    <BeamPoint
      id={id}
      label={label}
      className={cn(chip, "justify-center gap-1.5 px-1 @min-[520px]:gap-2.5 @min-[520px]:px-3.5")}
    >
      <Icon name={id} />
      {label}
    </BeamPoint>
  );
}

export function Scene({
  className,
  actionsRef,
  children,
  ...props
}: Partial<BeamProps> & { actionsRef?: Ref<BeamActions>; children?: ReactNode }) {
  return (
    <Beam
      label="Files, notes and code go to an assistant, which answers you"
      links={sampleLinks}
      actionsRef={actionsRef}
      className={cn("@container w-full", className)}
      {...props}
    >
      <div className="flex min-h-56 flex-col items-center justify-center gap-15 py-2 @min-[520px]:flex-row @min-[520px]:justify-between @min-[520px]:gap-4 @min-[520px]:px-2">
        <div className="grid w-full max-w-75 auto-cols-fr grid-flow-col gap-2 @min-[520px]:w-auto @min-[520px]:grid-flow-row @min-[520px]:gap-5.5">
          <Source id="files" label="Files" />
          <Source id="notes" label="Notes" />
          <Source id="code" label="Code" />
        </div>
        <BeamPoint id="assistant" label="Assistant" className={cn(chip, "gap-3 py-3.5 pe-5 ps-4")}>
          <Icon name="assistant" className="size-6" />
          <span>
            Assistant
            <span className="block text-ui-sm font-normal text-fg-muted">Reads all three</span>
          </span>
        </BeamPoint>
        <BeamPoint id="you" label="You" className={chip}>
          <Icon name="you" />
          You
        </BeamPoint>
      </div>
      {children}
    </Beam>
  );
}

type Values = Record<string, string | number | boolean>;

const everyOf = (values: Values) => (values.rhythm === "false" ? false : Number(values.rhythm));

export function Play({ values }: { values: Values }) {
  return (
    <Scene
      className="max-w-2xl"
      shape={values.shape === "square" ? "square" : "curved"}
      pace={values.pace === "brisk" ? "brisk" : "calm"}
      every={everyOf(values)}
      pausable={values.pausable === true}
    />
  );
}

export function snippet(values: Values) {
  return {
    children: "{points}",
    composite: {
      rhythm:
        values.rhythm === "2600"
          ? []
          : ([["every", everyOf(values)]] as [string, number | false][]),
    },
    props: ['label="Files go to an assistant"', "links={links}"],
  };
}
