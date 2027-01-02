"use client";

import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "@merino-ui/core";
import { CopyButton } from "../copy-button/copy-button";
import { ScrollArea } from "../scroll-area/scroll-area";

export interface CodeBlockProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The code as plain text. It is what Copy copies, and what shows when `lines` is not given. */
  code: string;
  /**
   * The same code coloured by your own highlighter, one node per line, such as spans with token
   * classes. Merino UI ships no highlighter; leave it out for plain text.
   */
  lines?: ReactNode[];
  /** Shown in the header and used as the scrolling region's name, such as "invoice.ts". */
  fileName?: string;
  /** Language name, set as data-language for your highlighter's styles. */
  language?: string;
  /** Shows a line number before each line. */
  lineNumbers?: boolean;
  /** Number of the first line, for an excerpt from the middle of a file. */
  startLine?: number;
  /** Line numbers to mark, counted the way they are shown. */
  highlightLines?: number[];
  /** Shows the Copy button. */
  copyable?: boolean;
  /** Label of the Copy button. Defaults to "Copy". */
  copyLabel?: string;
  /** Its label for the two seconds after a copy. Defaults to "Copied". */
  copiedLabel?: string;
  /** Its label when the clipboard refuses the write. Defaults to "Could not copy". */
  failedLabel?: string;
  /** Name of the scrolling region when there is no file name. */
  label?: string;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/** Code with a file name, line numbers, marked lines and a Copy button; colours come from your highlighter. */
export function CodeBlock({
  code,
  lines,
  fileName,
  language,
  lineNumbers = true,
  startLine = 1,
  highlightLines = [],
  copyable = true,
  copyLabel,
  copiedLabel,
  failedLabel,
  label = "Code",
  className,
  ref,
  ...props
}: CodeBlockProps) {
  // One trailing newline ends the file, not an empty last line.
  const plain = code.endsWith("\n") ? code.slice(0, -1) : code;
  const rows: ReactNode[] = lines ?? plain.split("\n");
  const marked = new Set(highlightLines);
  const lastNumber = startLine + rows.length - 1;
  const digits = String(lastNumber).length;
  const header = fileName !== undefined || copyable;

  return (
    <div
      ref={ref}
      data-slot="code-block"
      data-language={language}
      className={cn(
        "flex w-full min-w-0 flex-col overflow-hidden rounded-card border border-(--merino-control-edge) bg-fill text-fg",
        className,
      )}
      {...props}
    >
      {header ? (
        <div
          data-slot="code-block-header"
          className="flex min-h-11 items-center justify-between gap-3 ps-4 pe-1.5"
        >
          <span
            data-slot="code-block-file"
            className="min-w-0 truncate font-code text-ui-xs text-fg-muted"
          >
            {fileName}
          </span>
          {copyable ? (
            <CopyButton
              value={code}
              copyLabel={copyLabel}
              copiedLabel={copiedLabel}
              failedLabel={failedLabel}
              variant="ghost"
              size="sm"
            />
          ) : null}
        </div>
      ) : null}
      <ScrollArea orientation="horizontal" fade={false} aria-label={fileName ?? label}>
        <pre
          data-slot="code-block-pre"
          dir="ltr"
          className="m-0 py-3 font-code text-ui-sm leading-ui-body"
        >
          <code data-slot="code-block-code" className="grid min-w-max font-code">
            {rows.map((line, index) => {
              const number = startLine + index;
              const highlighted = marked.has(number);
              return (
                <span
                  key={number}
                  data-slot="code-block-line"
                  data-highlighted={highlighted ? "" : undefined}
                  className={cn(
                    "flex min-h-lh pe-4",
                    lineNumbers ? "ps-3" : "ps-4",
                    // The mark is a tint plus a bar at the start, so it does not rest on colour alone.
                    highlighted && "bg-accent-subtle shadow-[inset_2px_0_0_var(--merino-track-on)]",
                  )}
                >
                  {lineNumbers ? (
                    <span
                      aria-hidden="true"
                      data-slot="code-block-number"
                      className="me-4 shrink-0 text-end text-fg-subtle tabular-nums select-none"
                      style={{ minWidth: `${digits}ch` }}
                    >
                      {number}
                    </span>
                  ) : null}
                  <span data-slot="code-block-text" className="whitespace-pre">
                    {line}
                  </span>
                </span>
              );
            })}
          </code>
        </pre>
      </ScrollArea>
    </div>
  );
}
