"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type FocusEvent,
  type ReactNode,
  type Ref,
} from "react";
import {
  cn,
  lineDirection,
  useElementDirection,
  useIsomorphicLayoutEffect,
  usePrefersReducedMotion,
} from "@merino-ui/core";
import { Button, type ButtonProps } from "../button/button";
import { IconButton, type IconButtonProps } from "../icon-button/icon-button";

export type LatchState = "off" | "saving" | "on" | "undo" | "waiting" | "failed";
export type LatchUndo = "release" | "press" | "both" | "none";

/** Every sentence a screen reader hears. `next` is the state the change leads to, true for on. */
export interface LatchMessages {
  /** After a change was saved. */
  saved?: (subject: string, next: boolean) => string;
  /** When a change waits out the undo time. */
  held?: (subject: string, next: boolean, seconds: number) => string;
  /** After a held or waiting change was taken back. `saved` is what stays. */
  kept?: (subject: string, saved: boolean) => string;
  /** When there is no connection and the change waits for one. */
  waiting?: (subject: string) => string;
  /** After a change failed. */
  failed?: (subject: string, next: boolean) => string;
  /** A press on a final button that is already on. */
  final?: (subject: string) => string;
}

export interface LatchButtonProps extends Omit<
  ButtonProps,
  "children" | "variant" | "loading" | "count" | "shortcut" | "iconOnly" | "ref" | "value"
> {
  /** Saves the change. Resolved is saved, rejected is failed. */
  onAction: (next: boolean) => Promise<unknown>;
  /** The label while off, such as "Follow". */
  children: string;
  /** The label while on, such as "Following". */
  pressedLabel: string;
  /** The label while on under a returning pointer or focus, such as "Unfollow". */
  releaseLabel?: string;
  /** The saved state, controlled. Pair with onPressedChange. */
  pressed?: boolean;
  /** The saved state at first, when uncontrolled. */
  defaultPressed?: boolean;
  /** Called after onAction resolved, never at the press. */
  onPressedChange?: (pressed: boolean) => void;
  /** Who or what it is about. Screen readers hear it after the label; it is not shown. */
  subject?: string;
  /** Which change waits, so it can be taken back before it is sent: turning off ("release"), turning on ("press"), both or neither. */
  undo?: LatchUndo;
  /** How long the change waits, in milliseconds. */
  undoFor?: number;
  /** Once on, it stays on. */
  final?: boolean;
  /** For an app that knows its own connection. Without it the browser's online and offline events count. */
  online?: boolean;
  /** The look while off. On, it lies flat in the soft look. */
  variant?: "secondary" | "primary";
  /** Shows only the icon; the label and subject become the name and the tooltip. */
  iconOnly?: boolean;
  /** Icon while off. A plus by default. */
  icon?: ReactNode;
  /** Icon while on, in place of the drawn check. */
  pressedIcon?: ReactNode;
  undoLabel?: string;
  waitingLabel?: string;
  failedLabel?: string;
  messages?: LatchMessages;
  /** Where the tooltip of an icon-only button mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: IconButtonProps["container"];
  ref?: Ref<HTMLElement>;
}

/** The spinner waits this long, so a quick save shows no flash of progress. */
const SPINNER_DELAY_MS = 300;

type Step = { phase: "rest" | "saving" | "undo" | "waiting" | "failed"; next: boolean };
type Label = "off" | "on" | "release" | "undo" | "waiting" | "failed";
type Mark = Label | "dot" | "spinner";

const lower = (text: string): string => text.charAt(0).toLocaleLowerCase() + text.slice(1);
const about = (subject: string, text: string): string => (subject ? `${text} ${subject}` : text);
const lead = (subject: string, text: string): string =>
  subject ? `${subject}: ${lower(text)}` : text;

function defaultMessages(
  off: string,
  on: string,
  release: string | undefined,
): Required<LatchMessages> {
  const verb = (next: boolean): string => (next ? off : (release ?? "Turn off"));
  return {
    saved: (subject, next) =>
      next ? `${about(subject, on)}.` : `${lead(subject, `No longer ${lower(on)}`)}.`,
    held: (subject, next, seconds) =>
      `${about(subject, verb(next))} in ${seconds} seconds. Press again to undo.`,
    kept: (subject, saved) =>
      saved ? `${about(subject, `Still ${lower(on)}`)}.` : `${lead(subject, "Nothing was sent")}.`,
    waiting: (subject) =>
      `${lead(subject, "No connection")}. This is sent as soon as you are back online. Press to take it back.`,
    failed: (subject, next) =>
      `Could not ${about(subject, lower(verb(next)))}. Press to try again, or Escape to leave it.`,
    final: (subject) => `${lead(subject, `Already ${lower(on)}`)}.`,
  };
}

// The icons trade places with the icon-swap recipe's scale, blur and fade, and the labels with the
// text-swap recipe's rise and fade, all from motion tokens.
const swapClass =
  "col-start-1 row-start-1 flex size-4 items-center justify-center transition-[opacity,scale,filter] duration-(--merino-dur-base) ease-(--merino-ease-standard) data-[active=false]:scale-(--merino-enter-scale) data-[active=false]:opacity-0 data-[active=false]:blur-[calc(var(--merino-enter-y)/2)]";
const labelClass =
  "col-start-1 row-start-1 transition-[opacity,translate,filter] duration-(--merino-dur-base) ease-(--merino-ease-standard) data-[active=false]:opacity-0 data-[active=false]:blur-[calc(var(--merino-enter-y)/2)]";
const below = "data-[active=false]:translate-y-(--merino-enter-y)";
const above = "data-[active=false]:translate-y-[calc(var(--merino-enter-y)*-1)]";
const mirrored = "[[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:-scale-x-100";

function Glyph({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn("size-4", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

/** A button that stays in: it saves the change, can take it back first, and keeps one width. */
export function LatchButton({
  onAction,
  children,
  pressedLabel,
  releaseLabel,
  pressed,
  defaultPressed = false,
  onPressedChange,
  subject = "",
  undo = "release",
  undoFor = 5000,
  final = false,
  online,
  variant = "secondary",
  size = "md",
  iconOnly = false,
  icon,
  pressedIcon,
  undoLabel = "Undo",
  waitingLabel = "Waiting",
  failedLabel = "Try again",
  messages,
  disabled,
  container,
  className,
  ref,
  onClick,
  onKeyDown,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: LatchButtonProps) {
  const [inner, setInner] = useState(defaultPressed);
  const saved = pressed ?? inner;
  const [step, setStep] = useState<Step>({ phase: "rest", next: saved });
  const [spinning, setSpinning] = useState(false);
  const [said, setSaid] = useState("");
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // False from a press until the pointer or focus has left, so "Unfollow" never shows right under it.
  const [returned, setReturned] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [still, setStill] = useState(false);
  const systemReduced = usePrefersReducedMotion();

  // A change made from outside ends a held, waiting or failed one without sending it.
  const [seen, setSeen] = useState(saved);
  if (seen !== saved) {
    setSeen(saved);
    if (step.phase !== "rest" && step.phase !== "saving") setStep({ phase: "rest", next: saved });
  }

  // Read by timers and listeners, which must see the state as it is when they run.
  const now = useRef(step);
  const latest = useRef({ onAction, onPressedChange, online, subject, messages, saved });
  useIsomorphicLayoutEffect(() => {
    now.current = step;
    latest.current = { onAction, onPressedChange, online, subject, messages, saved };
  });
  const mounted = useRef(true);

  const text = () => ({
    ...defaultMessages(children, pressedLabel, releaseLabel),
    ...latest.current.messages,
  });

  const go = (next: Step) => {
    now.current = next;
    setStep(next);
  };

  async function send(next: boolean): Promise<void> {
    go({ phase: "saving", next });
    setSpinning(false);
    setSaid("");
    let ok = true;
    try {
      await latest.current.onAction(next);
    } catch {
      ok = false;
    }
    const { subject: who, onPressedChange: report } = latest.current;
    if (ok) {
      // The app hears of a saved change even when the button is gone by then.
      if (mounted.current) {
        setInner(next);
        go({ phase: "rest", next });
        setSaid(text().saved(who, next));
      }
      report?.(next);
      return;
    }
    if (!mounted.current) return;
    // It always tries first: only a failed try while there is no connection waits for one.
    const offline =
      latest.current.online === undefined
        ? navigator.onLine === false
        : latest.current.online === false;
    go({ phase: offline ? "waiting" : "failed", next });
    setSaid(offline ? text().waiting(who) : text().failed(who, next));
  }
  const sendRef = useRef(send);
  useIsomorphicLayoutEffect(() => {
    sendRef.current = send;
  });

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      // Leaving during Undo sends the change at once; a change waiting for a connection is dropped.
      if (now.current.phase === "undo") void sendRef.current(now.current.next);
    };
  }, []);

  useEffect(() => {
    if (step.phase !== "undo") return;
    const send = () => {
      if (now.current.phase === "undo") void sendRef.current(now.current.next);
    };
    const timer = setTimeout(send, undoFor);
    const tick = setInterval(() => setSeconds((left) => Math.max(1, left - 1)), 1000);
    window.addEventListener("pagehide", send);
    return () => {
      clearTimeout(timer);
      clearInterval(tick);
      window.removeEventListener("pagehide", send);
    };
  }, [step, undoFor]);

  useEffect(() => {
    if (step.phase !== "waiting") return;
    const send = () => {
      if (now.current.phase === "waiting") void sendRef.current(now.current.next);
    };
    if (online !== undefined) {
      if (online) send();
      return;
    }
    window.addEventListener("online", send);
    return () => window.removeEventListener("online", send);
  }, [step, online]);

  useEffect(() => {
    if (step.phase !== "saving") return;
    const timer = setTimeout(() => setSpinning(true), SPINNER_DELAY_MS);
    return () => clearTimeout(timer);
  }, [step]);

  const tint = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (step.phase !== "undo") return;
    const animation = tint.current?.animate?.([{ scale: "1 1" }, { scale: "0 1" }], {
      duration: undoFor,
      easing: "linear",
      fill: "forwards",
    });
    return () => animation?.cancel();
  }, [step, undoFor, still]);

  const press = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event as Parameters<NonNullable<ButtonProps["onClick"]>>[0]);
    if (event.defaultPrevented) return;
    const { phase, next } = now.current;
    setReturned(false);
    if (phase === "saving") return;
    if (phase === "undo" || phase === "waiting") {
      go({ phase: "rest", next: saved });
      setSaid(text().kept(subject, saved));
      return;
    }
    if (phase === "failed") {
      void send(next);
      return;
    }
    if (saved && final) {
      setSaid(text().final(subject));
      return;
    }
    const wanted = !saved;
    if (undo === "both" || undo === (wanted ? "press" : "release")) {
      const motion = event.currentTarget.closest("[data-motion]")?.getAttribute("data-motion");
      setStill(motion ? motion === "reduced" : systemReduced);
      setSeconds(Math.ceil(undoFor / 1000));
      go({ phase: "undo", next: wanted });
      setSaid(text().held(subject, wanted, Math.ceil(undoFor / 1000)));
      return;
    }
    void send(wanted);
  };

  const state: LatchState = step.phase === "rest" ? (saved ? "on" : "off") : step.phase;
  const releasing =
    state === "on" &&
    !final &&
    !disabled &&
    releaseLabel !== undefined &&
    returned &&
    (hovered || focused);
  // The label says where the change is heading as soon as it is pressed; the icon says whether it is saved.
  const label: Label = releasing
    ? "release"
    : state === "saving"
      ? step.next
        ? "on"
        : "off"
      : state;
  const mark: Mark = state === "saving" ? (spinning ? "spinner" : "dot") : label;
  const flat = state === "on" || state === "waiting" || (state === "saving" && step.next);
  const look: ButtonProps["variant"] = flat ? "soft" : state === "off" ? variant : "secondary";

  const labels: Array<[Label, string, string]> = [
    ["off", children, above],
    ["on", pressedLabel, below],
    ...(releaseLabel !== undefined && !final
      ? [["release", releaseLabel, below] as [Label, string, string]]
      : []),
    ...(undo !== "none"
      ? [["undo", undoLabel, step.next ? below : above] as [Label, string, string]]
      : []),
    ["waiting", waitingLabel, below],
    ["failed", failedLabel, below],
  ];
  const current = labels.find(([name]) => name === label)?.[1] ?? children;

  const marks: Array<[Mark, ReactNode]> = [
    [
      "off",
      icon ?? (
        <Glyph>
          <path d="M8 3.5v9M3.5 8h9" />
        </Glyph>
      ),
    ],
    [
      "on",
      pressedIcon ?? (
        // Drawn as the check-draw recipe times it, as one stroke: its two bars show a notch at 16px.
        <Glyph>
          <path
            data-slot="latch-button-check"
            d="m3.2 8.4 3.1 3.1 6.5-7"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={mark === "on" ? 0 : 1}
            className="transition-[stroke-dashoffset] duration-(--merino-dur-base) ease-(--merino-ease-enter) motion-reduce:transition-none in-data-[motion=reduced]:transition-none"
          />
        </Glyph>
      ),
    ],
    [
      "release",
      <Glyph key="release">
        <path d="M3.5 8h9" />
      </Glyph>,
    ],
    [
      "undo",
      still ? (
        <span key="count" data-slot="latch-button-count" className="text-ui-xs tabular-nums">
          {seconds}
        </span>
      ) : (
        <Glyph key="undo" className={mirrored}>
          <path d="M6 3.2 3 6.2l3 3" />
          <path d="M3 6.2h6.2a3.6 3.6 0 0 1 0 7.2H6.4" />
        </Glyph>
      ),
    ],
    [
      "waiting",
      <Glyph key="waiting">
        <circle cx="8" cy="8" r="5.5" strokeDasharray="2.1 2.22" />
      </Glyph>,
    ],
    [
      "failed",
      <Glyph key="failed">
        <circle cx="8" cy="8" r="6" />
        <path d="M8 5v3.4M8 10.9v.1" />
      </Glyph>,
    ],
    [
      "dot",
      <Glyph key="dot">
        <circle cx="8" cy="8" r="2" fill="currentColor" stroke="none" />
      </Glyph>,
    ],
    [
      "spinner",
      <Glyph
        key="spinner"
        className={cn(
          "motion-reduce:animate-none in-data-[motion=reduced]:animate-none",
          mark === "spinner" && "animate-spin [animation-duration:calc(var(--merino-dur-slow)*5)]",
        )}
      >
        <path d="M8 2.5A5.5 5.5 0 1 1 2.5 8" />
      </Glyph>,
    ],
  ];

  // The icon and the label stay centred as a pair by moving, never by changing the width. Until the
  // font has loaded the widths are wrong, so the label is only centred in its own room.
  const [direction, directionRef] = useElementDirection<HTMLElement>("ltr", ref);
  const [fontsReady, setFontsReady] = useState(false);
  const [shift, setShift] = useState(0);
  const cell = useRef<HTMLSpanElement>(null);
  const shown = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let live = true;
    void (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (live) setFontsReady(true);
    });
    return () => {
      live = false;
    };
  }, []);
  const measure = useCallback(() => {
    if (!cell.current || !shown.current) return;
    const room = cell.current.offsetWidth - shown.current.offsetWidth;
    setShift(Math.round(room / 2) * (direction === "rtl" ? -1 : 1));
  }, [direction]);
  useIsomorphicLayoutEffect(() => {
    if (!fontsReady) return;
    measure();
    if (typeof ResizeObserver === "undefined" || !cell.current || !shown.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(cell.current);
    observer.observe(shown.current);
    return () => observer.disconnect();
  }, [fontsReady, measure, label, iconOnly, children, pressedLabel, releaseLabel]);

  // Only a change that follows a press glides; the first measurement just takes its place.
  const [glides, setGlides] = useState(false);
  if (!glides && step.phase !== "rest") setGlides(true);

  const icons = (
    <span data-slot="latch-button-icon" aria-hidden="true" className="inline-grid">
      {marks.map(([name, drawing]) => (
        <span key={name} data-mark={name} data-active={mark === name} className={swapClass}>
          {drawing}
        </span>
      ))}
    </span>
  );

  const shared = {
    ...props,
    size,
    disabled,
    variant: look,
    "data-slot": "latch-button",
    "data-state": state,
    "aria-busy": state === "saving" || undefined,
    // Focus stays on the button while it saves and once it is final; only the press does nothing.
    ...(state === "saving" || (final && state === "on") ? { "aria-disabled": true } : null),
    onClick: press,
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(event as Parameters<NonNullable<ButtonProps["onKeyDown"]>>[0]);
      if (event.defaultPrevented || event.key !== "Escape" || now.current.phase !== "failed")
        return;
      event.preventDefault();
      event.stopPropagation();
      go({ phase: "rest", next: saved });
      setSaid(text().kept(subject, saved));
    },
    onPointerEnter: (event: PointerEvent<HTMLButtonElement>) => {
      onPointerEnter?.(event as Parameters<NonNullable<ButtonProps["onPointerEnter"]>>[0]);
      if (event.pointerType === "mouse") setHovered(true);
    },
    onPointerLeave: (event: PointerEvent<HTMLButtonElement>) => {
      onPointerLeave?.(event as Parameters<NonNullable<ButtonProps["onPointerLeave"]>>[0]);
      if (event.pointerType !== "mouse") return;
      setHovered(false);
      setReturned(true);
    },
    onFocus: (event: FocusEvent<HTMLButtonElement>) => {
      onFocus?.(event as Parameters<NonNullable<ButtonProps["onFocus"]>>[0]);
      setFocused(event.currentTarget.matches(":focus-visible"));
    },
    onBlur: (event: FocusEvent<HTMLButtonElement>) => {
      onBlur?.(event as Parameters<NonNullable<ButtonProps["onBlur"]>>[0]);
      setFocused(false);
      setReturned(true);
    },
    className: cn(
      "isolate overflow-hidden aria-disabled:cursor-default aria-busy:cursor-progress aria-disabled:active:scale-none!",
      state === "failed" && "text-danger-text",
      className,
    ),
  };

  const running =
    state === "undo" && !still ? (
      <span
        ref={tint}
        data-slot="latch-button-tint"
        aria-hidden="true"
        className="absolute inset-0 -z-10 origin-left bg-fill-hover [[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:origin-right"
      />
    ) : null;

  const live = (
    <span role="status" aria-live="polite" className="sr-only">
      {said}
    </span>
  );

  if (iconOnly) {
    return (
      <>
        <IconButton
          ref={directionRef}
          label={about(subject, current)}
          container={container}
          {...shared}
        >
          {running}
          {icons}
        </IconButton>
        {live}
      </>
    );
  }

  return (
    <>
      <Button ref={directionRef} {...shared}>
        {running}
        <span
          data-slot="latch-button-face"
          style={{ translate: `${shift}px 0` }}
          className={cn(
            "inline-flex items-center gap-(--merino-gap-inline)",
            glides &&
              "transition-[translate] duration-(--merino-dur-slow) ease-(--merino-ease-standard) motion-reduce:transition-none in-data-[motion=reduced]:transition-none",
          )}
        >
          {icons}
          <span
            ref={cell}
            data-slot="latch-button-labels"
            className={cn(
              "inline-grid",
              fontsReady ? "justify-items-start" : "justify-items-center",
            )}
          >
            {labels.map(([name, words, side]) => (
              <span
                key={name}
                ref={name === label ? shown : undefined}
                data-active={name === label}
                aria-hidden={name === label ? undefined : true}
                dir={lineDirection(words)}
                className={cn(labelClass, side)}
              >
                {words}
              </span>
            ))}
          </span>
        </span>
        {/* The space stays outside: a flex box draws none, and a name read from the tree keeps it. */}
        {subject ? " " : null}
        {subject ? <span className="sr-only">{subject}</span> : null}
      </Button>
      {live}
    </>
  );
}
