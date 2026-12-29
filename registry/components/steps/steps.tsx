"use client";

import type { ComponentProps, CSSProperties, ReactNode, Ref } from "react";
import { useRender } from "@base-ui/react/use-render";
import { cn, useUiComponents } from "@merino-ui/core";

export type StepsOrientation = "horizontal" | "vertical";
export type StepState = "done" | "current" | "next";

type StepsRender = useRender.ComponentProps<"nav">["render"];

export interface StepItem {
  label: ReactNode;
  /** A line under the label, such as "2 minutes". */
  description?: ReactNode;
  /** Lets a done step link back to its page, through the UiProvider link component. */
  href?: string;
}

export interface StepsProps extends Omit<
  ComponentProps<"nav">,
  "className" | "style" | "ref" | "children"
> {
  steps: StepItem[];
  /** Index of the current step, from 0. Steps before it are done; steps after it are next. */
  current: number;
  /** Lays the steps out in a row or a column. Defaults to horizontal. */
  orientation?: StepsOrientation;
  /** Accessible name of the steps navigation. Defaults to "Progress". */
  label?: string;
  /** Read after a done step's label by screen readers. Defaults to "done". */
  doneLabel?: string;
  /** Renders another element or component in place of the root nav. */
  render?: StepsRender;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

// The done marker is a fill behind a white check, so it keeps the plain accent. The current step's ring
// and the line after a done step stand alone, so they take track-on, which the contrast sweep holds at
// 3:1 on a surface in both themes.
const markerClass: Record<StepState, string> = {
  done: "border-accent bg-accent text-accent-fg",
  current: "border-track-on bg-surface text-accent-text ring-3 ring-accent-subtle",
  next: "border-border-strong bg-surface text-fg-muted",
};

function stateOf(index: number, current: number): StepState {
  if (index < current) return "done";
  if (index === current) return "current";
  return "next";
}

/** Where a person is in a flow of numbered steps: done, current and next. */
export function Steps({
  steps,
  current,
  orientation = "horizontal",
  label = "Progress",
  doneLabel = "done",
  render,
  className,
  ref,
  ...props
}: StepsProps) {
  const { Link } = useUiComponents();
  const horizontal = orientation === "horizontal";

  return useRender({
    defaultTagName: "nav",
    render,
    ref,
    props: {
      "aria-label": label,
      "data-slot": "steps",
      "data-orientation": orientation,
      className: cn("w-full text-ui-base", className),
      ...props,
      children: (
        <ol
          data-slot="steps-list"
          className={cn("flex", horizontal ? "w-full flex-row items-start" : "flex-col")}
        >
          {steps.map((step, index) => {
            const state = stateOf(index, current);
            const last = index === steps.length - 1;
            const name = (
              <>
                {step.label}
                {state === "done" ? <span className="sr-only">, {doneLabel}</span> : null}
              </>
            );
            const labelClass = cn(
              "font-(--merino-label-weight) leading-ui-title",
              state === "next" ? "text-fg-muted" : "text-fg",
            );
            return (
              <li
                key={index}
                data-slot="steps-item"
                data-state={state}
                aria-current={state === "current" ? "step" : undefined}
                // A step in a row has no min-w-0: equal shares alone can be narrower than a word, which then
                // runs up to the next label. The last step's words wrap once the others have no room to give.
                className={cn(
                  "flex",
                  horizontal ? "flex-1 flex-col gap-2 last:flex-initial" : "min-w-0 flex-row gap-3",
                )}
              >
                <div
                  className={cn(
                    "flex items-center",
                    horizontal ? "flex-row gap-2 pe-2" : "flex-col gap-1 self-stretch",
                  )}
                >
                  <span
                    data-slot="steps-marker"
                    aria-hidden="true"
                    className={cn(
                      "inline-flex size-7 shrink-0 items-center justify-center rounded-full border text-ui-sm font-(--merino-label-weight) tabular-nums",
                      "transition-[background-color,border-color,color,box-shadow] duration-(--merino-dur-base) ease-(--merino-ease-standard)",
                      markerClass[state],
                    )}
                  >
                    {state === "done" ? (
                      <svg
                        viewBox="0 0 16 16"
                        className="size-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m3.5 8.5 3 3 6-7" />
                      </svg>
                    ) : (
                      index + 1
                    )}
                  </span>
                  {last ? null : (
                    <span
                      data-slot="steps-connector"
                      aria-hidden="true"
                      className={cn(
                        "flex-1",
                        horizontal ? "h-px min-w-4" : "min-h-4 w-px",
                        state === "done" ? "bg-track-on" : "bg-border-strong",
                      )}
                    />
                  )}
                </div>
                <div
                  className={cn(
                    "flex min-w-0 flex-col gap-0.5",
                    horizontal ? "pe-3" : cn("pt-1", !last && "pb-5"),
                  )}
                >
                  {state === "done" && step.href !== undefined ? (
                    <Link
                      href={step.href}
                      data-slot="steps-link"
                      className={cn(
                        labelClass,
                        "w-fit rounded-button underline decoration-transparent underline-offset-2 hover:decoration-current",
                        "transition-[text-decoration-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
                        "pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:inset-y-[min(0px,(100%_-_var(--merino-hit-min))/2)]",
                      )}
                    >
                      {name}
                    </Link>
                  ) : (
                    <span data-slot="steps-label" className={labelClass}>
                      {name}
                    </span>
                  )}
                  {step.description !== undefined ? (
                    <span data-slot="steps-description" className="text-ui-sm text-fg-muted">
                      {step.description}
                    </span>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      ),
    },
  });
}
