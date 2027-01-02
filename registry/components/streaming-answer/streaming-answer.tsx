"use client";

import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@merino-ui/core";
import { Button } from "../button/button";
import { CopyButton } from "../copy-button/copy-button";
import { finishedSentences } from "./sentences";
import "./streaming-answer.css";

export type AnswerStatus = "thinking" | "writing" | "done" | "stopped" | "failed";

export interface StreamingAnswerLabels {
  retry: string;
  copy: string;
  /** Name of Copy for the two seconds after a copy. */
  copied: string;
  /** Name of Copy when the clipboard refuses the write. */
  copyFailed: string;
}

export interface StreamingAnswerProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  status: AnswerStatus;
  /** The answer so far, as your stream has delivered it. */
  text: string;
  /**
   * Draws the text, such as with your Markdown renderer. Without it, blank lines separate plain
   * paragraphs.
   */
  renderText?: (text: string) => ReactNode;
  /** Shows Try again once the answer is done, stopped or failed. */
  onRetry?: () => void;
  /** More controls after Copy and Try again, such as Answer feedback. */
  actions?: ReactNode;
  /** The words for each status, for another language. */
  statusLabels?: Partial<Record<AnswerStatus, string>>;
  /** The words of the two buttons, for another language. */
  labels?: Partial<StreamingAnswerLabels>;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
  /** Renders the root as another element. */
  render?: useRender.RenderProp;
}

const words: Record<AnswerStatus, string> = {
  thinking: "Thinking",
  writing: "Writing",
  done: "Done",
  stopped: "Stopped",
  failed: "Failed",
};

const defaultLabels: StreamingAnswerLabels = {
  retry: "Try again",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Could not copy",
};

const paragraphs = (text: string): ReactNode =>
  text
    .split(/\n{2,}/)
    .filter((part) => part.trim() !== "")
    .map((part, index) => (
      <p key={index} className="whitespace-pre-wrap">
        {part}
      </p>
    ));

/** An answer that arrives piece by piece: its status, its text with a caret, and what to do with it. */
export function StreamingAnswer({
  status,
  text,
  renderText = paragraphs,
  onRetry,
  actions,
  statusLabels,
  labels: labelsProp,
  className,
  style,
  ref,
  render,
  ...props
}: StreamingAnswerProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const busy = status === "thinking" || status === "writing";
  const label = statusLabels?.[status] ?? words[status];
  const sentences = finishedSentences(text, status === "done");
  const copyable = (status === "done" || status === "stopped") && text !== "";
  const retry = !busy && onRetry;
  const marks: Record<`data-${string}`, string> = {
    "data-slot": "streaming-answer",
    "data-state": status,
  };

  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        ...marks,
        style,
        className: cn("flex w-full min-w-0 flex-col gap-2 text-ui-base text-fg", className),
        children: (
          <>
            <div
              data-slot="streaming-answer-status"
              aria-hidden="true"
              className={cn(
                "flex items-center gap-2 text-fg-muted text-ui-sm",
                status === "failed" && "text-danger-text",
              )}
            >
              <span
                className={cn(
                  "size-2 shrink-0 rounded-full",
                  busy && "bg-accent",
                  status === "done" && "bg-(--merino-success-mark,var(--merino-success))",
                  status === "stopped" && "bg-fg-subtle",
                  status === "failed" && "bg-(--merino-danger-mark,var(--merino-danger))",
                )}
              />
              {label}
            </div>
            <div
              data-slot="streaming-answer-text"
              aria-busy={busy}
              className="flex min-w-0 flex-col gap-3 leading-ui-body break-words empty:hidden"
            >
              {/* With nothing written yet, an empty paragraph holds the caret. */}
              {text === "" ? busy ? <p /> : null : renderText(text)}
            </div>
            {/* Each finished sentence is added once; text that is still arriving is never read. */}
            <div
              data-slot="streaming-answer-announcer"
              role="status"
              aria-atomic="false"
              aria-relevant="additions"
              className="sr-only"
            >
              {sentences.map((sentence, index) => (
                <p key={`${index} ${sentence}`}>{sentence}</p>
              ))}
              {status === "writing" ? null : <p key={status}>{label}</p>}
            </div>
            {copyable || retry || actions ? (
              <div
                data-slot="streaming-answer-actions"
                className="-ms-2 flex flex-wrap items-center gap-1"
              >
                {/* Icon only: a text Copy button keeps the width of its longest label, a gap before Try again. */}
                {copyable ? (
                  <CopyButton
                    value={text}
                    copyLabel={labels.copy}
                    copiedLabel={labels.copied}
                    failedLabel={labels.copyFailed}
                    iconOnly
                    variant="ghost"
                    size="sm"
                  />
                ) : null}
                {retry ? (
                  <Button
                    data-slot="streaming-answer-retry"
                    variant="ghost"
                    size="sm"
                    onClick={onRetry}
                  >
                    {labels.retry}
                  </Button>
                ) : null}
                {actions}
              </div>
            ) : null}
          </>
        ),
      },
      props,
    ),
  });
}
