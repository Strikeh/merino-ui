"use client";

import { useId, useRef, useState, type CSSProperties, type HTMLAttributes, type Ref } from "react";
import { flushSync } from "react-dom";
import { mergeProps } from "@base-ui/react/merge-props";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { useRender } from "@base-ui/react/use-render";
import { cn, foldContent, foldRows, useControllableState, useFold } from "@merino-ui/core";
import { Button } from "../button/button";
import { Textarea } from "../textarea/textarea";
import "../../motion/check-draw/check-draw.css";

export type Rating = "up" | "down";

export interface Feedback {
  rating: Rating;
  /** The chosen reason chips; empty for a thumbs up. */
  reasons: string[];
  note: string;
}

export interface AnswerFeedbackLabels {
  /** Name of the thumbs up. */
  good: string;
  /** Name of the thumbs down. */
  bad: string;
  /** Names the reason chips as a group. */
  reasons: string;
  note: string;
  send: string;
}

export interface AnswerFeedbackProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onSubmit" | "defaultValue"
> {
  /** Controlled rating. */
  value?: Rating | null;
  defaultValue?: Rating | null;
  onValueChange?: (rating: Rating | null) => void;
  /** Called once per send: at once for a thumbs up, after Send for a thumbs down. */
  onSubmit?: (feedback: Feedback) => void;
  /** The chips offered after a thumbs down. */
  reasons?: string[];
  /** Names the two thumbs as a group. */
  label?: string;
  /** Shown once the feedback is sent. */
  thanks?: string;
  /** The other words, for another language. */
  labels?: Partial<AnswerFeedbackLabels>;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
  /** Renders the root as another element. */
  render?: useRender.RenderProp;
}

const defaultLabels: AnswerFeedbackLabels = {
  good: "Good answer",
  bad: "Bad answer",
  reasons: "What was wrong",
  note: "Note (optional)",
  send: "Send",
};

const defaultReasons = ["Wrong facts", "Missed the question", "Too long", "Too vague"];

const thumbClass =
  "inline-flex size-(--merino-control-h-sm) cursor-pointer items-center justify-center rounded-button border border-(--merino-control-edge) text-fg-muted transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:bg-fill-hover hover:text-fg data-pressed:bg-accent-subtle data-pressed:text-accent-text forced-colors:data-pressed:forced-color-adjust-none forced-colors:data-pressed:border-[Highlight]! forced-colors:data-pressed:bg-[Highlight]! forced-colors:data-pressed:text-[HighlightText]! forced-colors:data-pressed:focus-visible:outline-2! forced-colors:data-pressed:focus-visible:-outline-offset-4! forced-colors:data-pressed:focus-visible:outline-[HighlightText]! pointer-coarse:min-h-(--merino-hit-min) pointer-coarse:min-w-(--merino-hit-min)";

function Thumb({ down = false }: { down?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        transform={down ? "rotate(180 8 8)" : undefined}
        d="M5 7.25 7.5 2.5c1 0 1.75.75 1.6 1.9L8.75 6.5h3.4c.9 0 1.5.8 1.3 1.65l-1 4.25c-.15.65-.7 1.1-1.35 1.1H5zM5 7.25H2.75v6.25H5"
      />
    </svg>
  );
}

/** Thumbs up or down for one answer; down asks why. */
export function AnswerFeedback({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  onSubmit,
  reasons = defaultReasons,
  label = "Rate this answer",
  thanks = "Thanks for the feedback",
  labels: labelsProp,
  className,
  style,
  ref,
  render,
  ...props
}: AnswerFeedbackProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const [value, setValue] = useControllableState<Rating | null>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const [sent, setSent] = useState<Rating | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const down = useRef<HTMLButtonElement>(null);
  const panel = useId();
  const fold = useFold<HTMLDivElement>();
  const open = value === "down" && sent !== "down";
  const thanked = value !== null && sent === value;

  function rate(rating: Rating | null) {
    setValue(rating);
    setSent(rating === "up" ? "up" : null);
    if (rating === "up") onSubmit?.({ rating, reasons: [], note: "" });
  }

  function send() {
    onSubmit?.({ rating: "down", reasons: chosen, note: note.trim() });
    // The panel folds and turns inert, so focus goes back to the thumb first.
    flushSync(() => setSent("down"));
    down.current?.focus();
    setChosen([]);
    setNote("");
  }

  const marks: Record<`data-${string}`, string> = {
    "data-slot": "answer-feedback",
    "data-state": open ? "open" : thanked ? "sent" : "idle",
  };

  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        ...marks,
        style,
        className: cn("flex w-full min-w-0 flex-col text-fg", className),
        children: (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <ToggleGroup
                data-slot="answer-feedback-thumbs"
                aria-label={label}
                value={value ? [value] : []}
                onValueChange={(next) => rate(next[0] ?? null)}
                className="flex gap-0.5"
              >
                <Toggle value="up" aria-label={labels.good} className={thumbClass}>
                  <Thumb />
                </Toggle>
                <Toggle
                  ref={down}
                  value="down"
                  aria-label={labels.bad}
                  aria-expanded={open}
                  aria-controls={panel}
                  className={thumbClass}
                >
                  <Thumb down />
                </Toggle>
              </ToggleGroup>
              <p role="status" className="flex items-center gap-1.5 text-ui-sm text-fg-muted">
                <span
                  data-merino-check
                  data-state={thanked ? "on" : "off"}
                  aria-hidden="true"
                  className="text-success-text"
                >
                  <span data-part="short" />
                  <span data-part="long" />
                </span>
                {thanked ? thanks : ""}
              </p>
            </div>
            <div
              id={panel}
              ref={fold}
              data-slot="answer-feedback-panel"
              data-state={open ? "open" : "closed"}
              inert={!open}
              // Gives back the padding below, so the chips line up with the thumbs' row.
              className={cn(foldRows, foldContent, "-mx-1")}
            >
              <div className="min-h-0 overflow-hidden">
                {/* The padding keeps focus rings inside the clipped fold. */}
                <div className="flex flex-col items-start gap-2.5 p-1 pt-3">
                  <ToggleGroup
                    multiple
                    aria-label={labels.reasons}
                    value={chosen}
                    onValueChange={(next) => setChosen(next)}
                    className="flex flex-wrap gap-1.5"
                  >
                    {reasons.map((reason) => (
                      <Toggle
                        key={reason}
                        value={reason}
                        className="inline-flex h-7 cursor-pointer items-center rounded-full border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg shadow-none transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:bg-fill-hover data-pressed:border-accent-border contrast-more:data-pressed:border-(--merino-control-edge) data-pressed:bg-accent-subtle data-pressed:text-accent-text forced-colors:data-pressed:forced-color-adjust-none forced-colors:data-pressed:border-[Highlight]! forced-colors:data-pressed:bg-[Highlight]! forced-colors:data-pressed:text-[HighlightText]! forced-colors:data-pressed:focus-visible:outline-2! forced-colors:data-pressed:focus-visible:-outline-offset-4! forced-colors:data-pressed:focus-visible:outline-[HighlightText]! pointer-coarse:min-h-(--merino-hit-min)"
                      >
                        {reason}
                      </Toggle>
                    ))}
                  </ToggleGroup>
                  <Textarea
                    label={labels.note}
                    size="sm"
                    rows={2}
                    value={note}
                    onValueChange={setNote}
                  />
                  <Button variant="primary" size="sm" onClick={send}>
                    {labels.send}
                  </Button>
                </div>
              </div>
            </div>
          </>
        ),
      },
      props,
    ),
  });
}
