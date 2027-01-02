"use client";

import type { ComponentProps, CSSProperties, ReactNode, Ref } from "react";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@merino-ui/core";

export type AlertTone = "neutral" | "info" | "success" | "warning" | "danger";
export type AlertVariant = "subtle" | "outline";

export interface AlertProps extends Omit<ComponentProps<"div">, "className" | "style" | "ref"> {
  tone?: AlertTone;
  /** `subtle` fills with the tone's surface; `outline` keeps the page surface and a tone border. */
  variant?: AlertVariant;
  /** Replaces the tone's icon. Pass `null` to hide it. */
  icon?: ReactNode;
  /** Shows a close button that calls this. The parent decides whether to unmount the alert. */
  onDismiss?: () => void;
  /** Accessible name of the close button. Defaults to "Dismiss". */
  dismissLabel?: string;
  /** Renders another element or component in place of the root div. */
  render?: useRender.ComponentProps<"div">["render"];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

const toneIcon: Record<Exclude<AlertTone, "neutral">, ReactNode> = {
  info: <path d="M8 7.5v4M8 4.5v.01" />,
  success: <path d="m3.5 8.5 3 3 6-7" />,
  warning: <path d="M8 3.5v5M8 11.5v.01" />,
  danger: <path d="m4.5 4.5 7 7m0-7-7 7" />,
};

const subtleClass: Record<AlertTone, string> = {
  neutral: "border-(--merino-control-edge) bg-fill text-fg",
  info: "border-(--merino-control-edge) bg-info-subtle text-info-text",
  success: "border-(--merino-control-edge) bg-success-subtle text-success-text",
  warning: "border-(--merino-control-edge) bg-warning-subtle text-warning-text",
  danger: "border-(--merino-control-edge) bg-danger-subtle text-danger-text",
};

const outlineClass: Record<AlertTone, string> = {
  neutral: "border-(--merino-card-border) bg-surface text-fg",
  info: "border-(--merino-card-border) bg-surface text-fg",
  success: "border-(--merino-card-border) bg-surface text-fg",
  warning: "border-(--merino-card-border) bg-surface text-fg",
  danger: "border-(--merino-card-border) bg-surface text-fg",
};

const iconClass: Record<AlertTone, string> = {
  neutral: "text-fg-muted",
  info: "text-info-text",
  success: "text-success-text",
  warning: "text-warning-text",
  danger: "text-danger-text",
};

/** Warning and danger interrupt assistive technology; the other tones wait for a pause. */
const defaultRole: Record<AlertTone, "alert" | "status"> = {
  neutral: "status",
  info: "status",
  success: "status",
  warning: "alert",
  danger: "alert",
};

export function Alert({
  tone = "neutral",
  variant = "subtle",
  icon,
  onDismiss,
  dismissLabel = "Dismiss",
  render,
  className,
  children,
  role,
  ref,
  ...props
}: AlertProps) {
  const iconNode =
    icon !== undefined ? (
      icon
    ) : tone === "neutral" ? (
      <span className="size-1.5 rounded-full bg-current" />
    ) : (
      <svg
        viewBox="0 0 16 16"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {toneIcon[tone]}
      </svg>
    );

  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: {
      role: role ?? defaultRole[tone],
      "data-slot": "alert",
      "data-tone": tone,
      "data-variant": variant,
      className: cn(
        "relative flex w-full items-start gap-3 rounded-card border p-3 text-ui-base leading-ui-body",
        variant === "subtle" ? subtleClass[tone] : outlineClass[tone],
        onDismiss && "pe-12",
        className,
      ),
      ...props,
      children: (
        <>
          {iconNode === null ? null : (
            <span
              data-slot="alert-icon"
              aria-hidden="true"
              className={cn(
                "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center",
                iconClass[tone],
              )}
            >
              {iconNode}
            </span>
          )}
          <div data-slot="alert-body" className="flex min-w-0 flex-1 flex-col gap-1">
            {children}
          </div>
          {onDismiss ? (
            <button
              type="button"
              data-slot="alert-dismiss"
              aria-label={dismissLabel}
              onClick={onDismiss}
              className={cn(
                "absolute end-2 top-2 inline-flex size-(--merino-control-h-sm) cursor-pointer items-center justify-center rounded-button text-current",
                "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:bg-surface-hover active:bg-surface-active",
                "pointer-coarse:size-(--merino-hit-min)",
              )}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              >
                <path d="m4 4 8 8M12 4l-8 8" />
              </svg>
            </button>
          ) : null}
        </>
      ),
    },
  });
}

export interface AlertTitleProps extends ComponentProps<"div"> {
  ref?: Ref<HTMLDivElement>;
}

export function AlertTitle({ className, ref, ...props }: AlertTitleProps) {
  return (
    <div
      ref={ref}
      data-slot="alert-title"
      className={cn("font-display font-(--merino-weight-title) leading-ui-title", className)}
      {...props}
    />
  );
}

export interface AlertDescriptionProps extends ComponentProps<"div"> {
  ref?: Ref<HTMLDivElement>;
}

export function AlertDescription({ className, ref, ...props }: AlertDescriptionProps) {
  return (
    <div
      ref={ref}
      data-slot="alert-description"
      className={cn("text-ui-sm leading-ui-body", className)}
      {...props}
    />
  );
}

export interface AlertActionsProps extends ComponentProps<"div"> {
  ref?: Ref<HTMLDivElement>;
}

/** Row for the alert's follow-up actions, under the text. */
export function AlertActions({ className, ref, ...props }: AlertActionsProps) {
  return (
    <div
      ref={ref}
      data-slot="alert-actions"
      className={cn("mt-1 flex flex-wrap gap-(--merino-gap-inline)", className)}
      {...props}
    />
  );
}
