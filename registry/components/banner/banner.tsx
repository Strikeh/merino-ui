"use client";

import type { ComponentProps, CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { useRender } from "@base-ui/react/use-render";
import { cn, useControllableState, useUiComponents } from "@merino-ui/core";

export type BannerTone = "neutral" | "info" | "success" | "warning" | "danger";

export interface BannerProps extends Omit<
  ComponentProps<"section">,
  "className" | "style" | "ref"
> {
  /** Status colour and icon. Defaults to info. */
  tone?: BannerTone;
  /** Controlled visibility. Pair with onOpenChange. */
  open?: boolean;
  /** Initial visibility when uncontrolled. Defaults to true. */
  defaultOpen?: boolean;
  /** Called with false when the close button is pressed. Store it to remember the close. */
  onOpenChange?: (open: boolean) => void;
  /** Shows the close button. Defaults to true. */
  closable?: boolean;
  /** Accessible name of the close button. Defaults to "Dismiss". */
  closeLabel?: string;
  /** A follow-up beside the message, usually a BannerAction. */
  action?: ReactNode;
  /** Replaces the tone's icon. Pass null to hide it. */
  icon?: ReactNode;
  /** Accessible name of the banner region. Defaults to "Announcement". */
  label?: string;
  /** Renders another element or component in place of the root section. */
  render?: useRender.ComponentProps<"section">["render"];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

const toneIcon: Record<Exclude<BannerTone, "neutral">, ReactNode> = {
  info: (
    <>
      <circle cx="8" cy="8" r="6.25" />
      <path d="M8 7.5v3.5M8 5v.01" />
    </>
  ),
  success: (
    <>
      <circle cx="8" cy="8" r="6.25" />
      <path d="m5.5 8.25 1.75 1.75 3.25-3.75" />
    </>
  ),
  warning: <path d="M8 2.75 14 13.25H2L8 2.75ZM8 6.75V9.5M8 11.5v.01" />,
  danger: (
    <>
      <circle cx="8" cy="8" r="6.25" />
      <path d="M8 4.75V8.5M8 11v.01" />
    </>
  ),
};

const toneClass: Record<BannerTone, string> = {
  neutral: "border-(--merino-control-edge) bg-fill text-fg",
  info: "border-(--merino-control-edge) bg-info-subtle text-info-text",
  success: "border-(--merino-control-edge) bg-success-subtle text-success-text",
  warning: "border-(--merino-control-edge) bg-warning-subtle text-warning-text",
  danger: "border-(--merino-control-edge) bg-danger-subtle text-danger-text",
};

/** A message across the full width of the top of a page, with an optional action and a close button. */
export function Banner({
  tone = "info",
  open,
  defaultOpen = true,
  onOpenChange,
  closable = true,
  closeLabel = "Dismiss",
  action,
  icon,
  label = "Announcement",
  render,
  className,
  children,
  ref,
  ...props
}: BannerProps) {
  const [shown, setShown] = useControllableState({
    value: open,
    defaultValue: defaultOpen !== false,
    onChange: onOpenChange,
  });

  const iconNode =
    icon !== undefined ? (
      icon
    ) : tone === "neutral" ? null : (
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

  const banner = useRender({
    defaultTagName: "section" as const,
    render,
    ref,
    enabled: shown !== false,
    props: {
      "aria-label": label,
      "data-slot": "banner",
      "data-tone": tone,
      className: cn(
        "flex w-full items-start gap-3 border-b px-4 py-2.5 text-ui-base leading-ui-body",
        toneClass[tone],
        className,
      ),
      ...props,
      children: (
        <>
          {iconNode === null ? null : (
            <span
              data-slot="banner-icon"
              aria-hidden="true"
              className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center"
            >
              {iconNode}
            </span>
          )}
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1">
            <div data-slot="banner-message" className="min-w-0 flex-1 basis-56">
              {children}
            </div>
            {action !== undefined ? (
              <div data-slot="banner-actions" className="flex shrink-0 items-center gap-3">
                {action}
              </div>
            ) : null}
          </div>
          {closable ? (
            <BaseButton
              data-slot="banner-close"
              aria-label={closeLabel}
              onClick={() => setShown(false)}
              className={cn(
                "-my-1 -me-1.5 inline-flex size-(--merino-control-h-sm) shrink-0 cursor-pointer items-center justify-center rounded-button text-current",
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
            </BaseButton>
          ) : null}
        </>
      ),
    },
  });

  return shown === false ? null : banner;
}

export interface BannerActionProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "className" | "style"
> {
  /** Renders a link to this address, through the UiProvider link component, instead of a button. */
  href?: string;
  className?: string;
  style?: CSSProperties;
}

const actionClass =
  "inline-flex cursor-pointer items-center font-(--merino-label-weight) text-current underline decoration-current/40 underline-offset-2 transition-[text-decoration-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:decoration-current pointer-coarse:min-h-(--merino-hit-min)";

/** The banner's follow-up: a link with href, a button without. */
export function BannerAction({ href, className, style, children, ...props }: BannerActionProps) {
  const { Link } = useUiComponents();
  if (href !== undefined) {
    return (
      <Link
        href={href}
        data-slot="banner-action"
        style={style}
        className={cn(actionClass, className)}
        {...props}
      >
        {children}
      </Link>
    );
  }
  return (
    <BaseButton
      data-slot="banner-action"
      style={style}
      className={cn(actionClass, className)}
      {...props}
    >
      {children}
    </BaseButton>
  );
}
