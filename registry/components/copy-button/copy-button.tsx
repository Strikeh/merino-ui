"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import { cn } from "@merino-ui/core";
import { Button, type ButtonProps } from "../button/button";
import { IconButton, type IconButtonProps } from "../icon-button/icon-button";

export type CopyState = "idle" | "copied" | "failed";

export interface CopyButtonProps extends Omit<
  ButtonProps,
  "children" | "value" | "onClick" | "iconOnly" | "loading" | "count" | "ref"
> {
  /** The text to copy, or a function that returns it at the moment of the press. */
  value: string | (() => string);
  /** Label before copying. Defaults to "Copy". */
  copyLabel?: string;
  /** Label for the two seconds after a copy. Defaults to "Copied". */
  copiedLabel?: string;
  /** Label when the clipboard refuses the write. Defaults to "Could not copy". */
  failedLabel?: string;
  /** Shows only the icon; the current label becomes the name and the tooltip. */
  iconOnly?: boolean;
  /** Where the tooltip of an icon-only button mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: IconButtonProps["container"];
  /** Called after each attempt with whether the clipboard accepted it. */
  onCopyResult?: (copied: boolean) => void;
  ref?: Ref<HTMLElement>;
}

const RESET_MS = 2000;

// The swap follows the icon-swap recipe: both icons share a cell and trade places with the
// recipe's scale, blur and fade, all from motion tokens.
const swapClass = cn(
  "col-start-1 row-start-1 transition-[opacity,scale,filter] duration-(--merino-dur-base) ease-(--merino-ease-standard)",
  "data-[active=false]:scale-(--merino-enter-scale) data-[active=false]:opacity-0 data-[active=false]:blur-[calc(var(--merino-enter-y)/2)]",
);

// The label swap follows the text-swap recipe: the three labels share one cell, so the button keeps
// the width of the longest and does not jump when the text changes.
const labelClass = cn(
  "col-start-1 row-start-1 justify-self-start transition-[opacity,translate,filter] duration-(--merino-dur-base) ease-(--merino-ease-standard)",
  "data-[active=false]:translate-y-(--merino-enter-y) data-[active=false]:opacity-0 data-[active=false]:blur-[calc(var(--merino-enter-y)/2)]",
);

function CopyIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
      <path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" />
    </svg>
  );
}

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

function CrossIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
    >
      <path d="m4 4 8 8M12 4l-8 8" />
    </svg>
  );
}

/** Copies a value to the clipboard and says so, or says plainly that the clipboard refused. */
export function CopyButton({
  value,
  copyLabel = "Copy",
  copiedLabel = "Copied",
  failedLabel = "Could not copy",
  iconOnly = false,
  container,
  onCopyResult,
  variant,
  ...props
}: CopyButtonProps) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const label = state === "copied" ? copiedLabel : state === "failed" ? failedLabel : copyLabel;

  async function copy(): Promise<void> {
    let ok = false;
    try {
      await navigator.clipboard.writeText(typeof value === "function" ? value() : value);
      ok = true;
    } catch {
      ok = false;
    }
    setState(ok ? "copied" : "failed");
    onCopyResult?.(ok);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), RESET_MS);
  }

  const icons = (
    <span data-slot="copy-button-icon" aria-hidden="true" className="inline-grid">
      <span data-active={state === "idle"} className={swapClass}>
        <CopyIcon />
      </span>
      <span data-active={state === "copied"} className={swapClass}>
        <CheckIcon />
      </span>
      <span data-active={state === "failed"} className={swapClass}>
        <CrossIcon />
      </span>
    </span>
  );

  // Both buttons are named by `label`, so a screen reader hears the same words a sighted person reads;
  // the polite region repeats the result for a press that moves no focus.
  const live = (
    <span role="status" aria-live="polite" className="sr-only">
      {state === "idle" ? "" : label}
    </span>
  );

  if (iconOnly) {
    return (
      <>
        <IconButton
          data-slot="copy-button"
          data-state={state}
          label={label}
          container={container}
          variant={variant}
          onClick={() => void copy()}
          {...props}
        >
          {icons}
        </IconButton>
        {live}
      </>
    );
  }
  return (
    <>
      <Button
        data-slot="copy-button"
        data-state={state}
        variant={variant}
        onClick={() => void copy()}
        {...props}
      >
        {icons}
        <span data-slot="copy-button-label" className="inline-grid">
          {[
            ["idle", copyLabel],
            ["copied", copiedLabel],
            ["failed", failedLabel],
          ].map(([name, text]) => (
            <span
              key={name}
              data-active={state === name}
              aria-hidden={state === name ? undefined : true}
              className={labelClass}
            >
              {text}
            </span>
          ))}
        </span>
      </Button>
      {live}
    </>
  );
}
