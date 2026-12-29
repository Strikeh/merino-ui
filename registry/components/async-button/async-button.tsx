"use client";

import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { cn } from "@merino-ui/core";
import { Button, type ButtonProps } from "../button/button";
import { Spinner } from "../spinner/spinner";

export type AsyncPhase = "idle" | "pending" | "success" | "failed";

export interface AsyncButtonProps extends Omit<
  ButtonProps,
  "onClick" | "loading" | "children" | "count" | "shortcut" | "iconOnly" | "ref"
> {
  /** Runs on a press. The button follows the promise it returns: resolved is success, rejected is failed. */
  onAction: () => Promise<unknown>;
  /** The label at rest. */
  children: ReactNode;
  /** Label while the task runs. Defaults to "Working". */
  pendingLabel?: string;
  /** Label after the task succeeds. Defaults to "Done". */
  successLabel?: string;
  /** Label after the task fails. Defaults to "Try again". */
  failedLabel?: string;
  ref?: Ref<HTMLElement>;
}

/** The spinner waits this long, so a quick task shows no flash of progress. */
const SPINNER_DELAY_MS = 300;
/** A success stays on the button this long before it returns to its resting label. */
const RESET_MS = 2000;

// The labels trade places with the text-swap recipe's motion. They share one cell, so the button
// keeps the width of the longest label and the layout does not move.
const cellClass = cn(
  "col-start-1 row-start-1 inline-flex items-center justify-center gap-(--merino-gap-inline) transition-[opacity,translate,filter] duration-(--merino-dur-base) ease-(--merino-ease-standard)",
  "data-[active=false]:translate-y-(--merino-enter-y) data-[active=false]:opacity-0 data-[active=false]:blur-[calc(var(--merino-enter-y)/2)]",
);

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  );
}

/** A button that runs a task and shows working, done or failed on itself, without changing width. */
export function AsyncButton({
  onAction,
  children,
  pendingLabel = "Working",
  successLabel = "Done",
  failedLabel = "Try again",
  ...props
}: AsyncButtonProps) {
  const [phase, setPhase] = useState<AsyncPhase>("idle");
  const [spinning, setSpinning] = useState(false);
  const timers = useRef<{
    spinner?: ReturnType<typeof setTimeout>;
    reset?: ReturnType<typeof setTimeout>;
  }>({});
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    const pending = timers.current;
    return () => {
      alive.current = false;
      clearTimeout(pending.spinner);
      clearTimeout(pending.reset);
    };
  }, []);

  async function run(): Promise<void> {
    if (phase === "pending") return;
    clearTimeout(timers.current.reset);
    setPhase("pending");
    setSpinning(false);
    timers.current.spinner = setTimeout(() => setSpinning(true), SPINNER_DELAY_MS);
    let outcome: AsyncPhase = "success";
    try {
      await onAction();
    } catch {
      outcome = "failed";
    }
    clearTimeout(timers.current.spinner);
    if (!alive.current) return;
    setSpinning(false);
    setPhase(outcome);
    // A failure stays until the next press, so "Try again" is still there when someone looks back.
    if (outcome === "success") timers.current.reset = setTimeout(() => setPhase("idle"), RESET_MS);
  }

  const pending = phase === "pending";
  // Until the spinner shows, a pending task keeps the resting label, so a quick task does not flash.
  const shown: AsyncPhase = pending && !spinning ? "idle" : phase;
  const announce =
    phase === "success"
      ? successLabel
      : phase === "failed"
        ? failedLabel
        : spinning
          ? pendingLabel
          : "";

  return (
    <>
      <Button
        data-slot="async-button"
        data-state={phase}
        aria-busy={pending || undefined}
        aria-disabled={pending || undefined}
        onClick={(event) => {
          if (pending) event.preventDefault();
          else void run();
        }}
        {...props}
      >
        <span className="inline-grid">
          <span
            data-active={shown === "idle"}
            aria-hidden={shown === "idle" ? undefined : true}
            className={cellClass}
          >
            {children}
          </span>
          <span
            data-active={shown === "pending"}
            aria-hidden={shown === "pending" ? undefined : true}
            className={cellClass}
          >
            {shown === "pending" ? (
              <Spinner data-slot="async-button-spinner" className="text-current" />
            ) : (
              <span aria-hidden="true" className="size-4" />
            )}
            {pendingLabel}
          </span>
          <span
            data-active={shown === "success"}
            aria-hidden={shown === "success" ? undefined : true}
            className={cellClass}
          >
            <CheckIcon />
            {successLabel}
          </span>
          <span
            data-active={shown === "failed"}
            aria-hidden={shown === "failed" ? undefined : true}
            className={cellClass}
          >
            {failedLabel}
          </span>
        </span>
      </Button>
      <span role="status" aria-live="polite" className="sr-only">
        {announce}
      </span>
    </>
  );
}
