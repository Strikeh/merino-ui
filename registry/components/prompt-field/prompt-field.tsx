"use client";

import {
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
} from "react";
import { flushSync } from "react-dom";
import { Field } from "@base-ui/react/field";
import { useRender } from "@base-ui/react/use-render";
import { cn, useControllableState } from "@merino-ui/core";
import { IconButton } from "../icon-button/icon-button";
import { Tag } from "../tag/tag";
import "../../motion/icon-swap/icon-swap.css";

export interface PromptFile {
  id: string;
  name: string;
}

export interface PromptFieldLabels {
  send: string;
  /** Name of the button while an answer is running. */
  stop: string;
  /** Names the chips as a list. */
  files: string;
  /** Name of a chip's remove button. */
  removeFile: (name: string) => string;
}

const defaultLabels: PromptFieldLabels = {
  send: "Send",
  stop: "Stop",
  files: "Attached files",
  removeFile: (name) => `Remove ${name}`,
};

export interface PromptFieldProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "className" | "style" | "value" | "defaultValue" | "onChange" | "onSubmit" | "ref" | "rows"
> {
  /** Names the text box for assistive technology. */
  label?: string;
  /** Controlled text. */
  value?: string;
  /** Initial text of an uncontrolled field. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called with the text and the attached files when the person sends. */
  onSubmit?: (value: string, files: PromptFile[]) => void;
  /** An answer is running: Send turns into Stop, and Enter does not send. */
  busy?: boolean;
  /** Called by the Stop button and by Escape while busy. */
  onStop?: () => void;
  /** Attached files, drawn as chips. The caller owns the list. */
  files?: PromptFile[];
  /** Called by a chip's remove button. Without it the chips cannot be removed. */
  onRemoveFile?: (id: string) => void;
  /** Controls beside Send, such as an attach button or a Model picker. */
  tools?: ReactNode;
  /**
   * Your own control in Send's place, such as a Split button. Enter still calls onSubmit; without
   * onSubmit it breaks the line, so the text stays for your control to send.
   */
  send?: ReactNode;
  /** The text box grows to this many lines, then scrolls. */
  maxRows?: number;
  /** The other words, for another language. */
  labels?: Partial<PromptFieldLabels>;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
  textareaRef?: Ref<HTMLTextAreaElement>;
  /** Renders the root as another element. */
  render?: useRender.RenderProp;
}

function SendIcon() {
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
      <path d="M8 13V3.5M3.75 7.25 8 3l4.25 4.25" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="currentColor">
      <rect x="4" y="4" width="8" height="8" rx="1.5" />
    </svg>
  );
}

/** The box a person writes a prompt in: files above, tools below, and one button that sends or stops. */
export function PromptField({
  label = "Message",
  placeholder = "Ask anything",
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSubmit,
  busy = false,
  onStop,
  files = [],
  onRemoveFile,
  tools,
  send: sendControl,
  maxRows = 8,
  labels: labelsProp,
  disabled = false,
  onKeyDown,
  className,
  style,
  ref,
  textareaRef,
  render,
  ...textareaProps
}: PromptFieldProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const textarea = useRef<HTMLInputElement>(null);
  const chips = useRef<HTMLUListElement>(null);
  const empty = value.trim() === "" && files.length === 0;

  // Field.Control is typed for an input; the node it renders here is the textarea.
  useImperativeHandle(textareaRef, () => textarea.current as unknown as HTMLTextAreaElement, []);

  function send() {
    if (busy || disabled || empty) return;
    onSubmit?.(value, files);
    setValue("");
  }

  function remove(id: string, index: number) {
    flushSync(() => onRemoveFile?.(id));
    // Focus moves to the chip that takes the removed one's place, or to the text box after the last.
    const buttons = chips.current?.querySelectorAll<HTMLElement>('[data-slot="tag-remove"]');
    const next = buttons?.[Math.min(index, buttons.length - 1)];
    (next ?? textarea.current)?.focus();
  }

  // Escape is read on the whole field, so it also stops from the Stop button. A popup a tool opened is
  // mounted outside this element, and its Escape only closes it.
  function escape(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape" || !busy || event.defaultPrevented || event.nativeEvent.isComposing)
      return;
    if (!event.currentTarget.contains(event.target as Node)) return;
    event.preventDefault();
    onStop?.();
  }

  const action = busy ? labels.stop : labels.send;
  const marks: Record<`data-${string}`, string> = {
    "data-slot": "prompt-field",
    "data-state": busy ? "busy" : "idle",
  };

  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: {
      ...marks,
      style,
      onKeyDown: escape,
      className: cn(
        "flex w-full min-w-0 flex-col gap-2 rounded-card border border-(--merino-field-border) bg-(--merino-field-bg) p-2 text-fg shadow-(--merino-field-shadow)",
        "transition-[border-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
        "hover:[--merino-field-border:var(--merino-border-control)] has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-ring",
        disabled && "border-(--merino-control-edge) bg-fill shadow-none",
        className,
      ),
      children: (
        <>
          {files.length > 0 ? (
            <ul
              ref={chips}
              data-slot="prompt-field-files"
              aria-label={labels.files}
              className="flex flex-wrap gap-1.5"
            >
              {files.map((file, index) => (
                <li key={file.id} className="flex max-w-full min-w-0">
                  <Tag
                    disabled={disabled}
                    onRemove={onRemoveFile ? () => remove(file.id, index) : undefined}
                    removeLabel={labels.removeFile(file.name)}
                  >
                    {file.name}
                  </Tag>
                </li>
              ))}
            </ul>
          ) : null}
          <Field.Root disabled={disabled} className="flex">
            <Field.Control
              ref={textarea}
              render={<textarea rows={1} />}
              data-slot="prompt-field-input"
              aria-label={label}
              placeholder={placeholder}
              value={value}
              onValueChange={(next) => setValue(next)}
              style={{ maxHeight: `calc(${maxRows}lh + 0.5rem)` }}
              className="field-sizing-content w-full min-w-0 resize-none overflow-y-auto bg-transparent px-2 py-1 text-(length:--merino-field-font-size) leading-6 text-fg outline-none placeholder:text-fg-muted focus-visible:shadow-none! data-disabled:cursor-not-allowed data-disabled:text-fg-disabled"
              {...(textareaProps as object)}
              onKeyDown={(event) => {
                onKeyDown?.(event as unknown as KeyboardEvent<HTMLTextAreaElement>);
                if (event.defaultPrevented || event.key !== "Enter" || event.shiftKey) return;
                // An input method confirms a word with Enter. Safari ends the composition before the
                // key arrives, and only the old key code 229 still says so.
                if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
                // With your own control and nobody to hand the text to, sending would only erase it.
                if (sendControl && !onSubmit) return;
                event.preventDefault();
                send();
              }}
            />
          </Field.Root>
          <div data-slot="prompt-field-bar" className="flex items-end justify-between gap-2">
            <div
              data-slot="prompt-field-tools"
              className="flex min-w-0 flex-wrap items-center gap-1.5"
            >
              {tools}
            </div>
            {sendControl ?? (
              <IconButton
                data-slot="prompt-field-send"
                label={action}
                variant="primary"
                tooltip={false}
                disabled={busy ? false : disabled || empty}
                // A sent or stopped field leaves the button disabled; keyboard focus stays on it.
                focusableWhenDisabled
                onClick={busy ? () => onStop?.() : send}
              >
                <span data-merino-icon-swap data-state={busy ? "b" : "a"} aria-hidden="true">
                  <span data-icon="a">
                    <SendIcon />
                  </span>
                  <span data-icon="b">
                    <StopIcon />
                  </span>
                </span>
              </IconButton>
            )}
          </div>
        </>
      ),
    },
  });
}
