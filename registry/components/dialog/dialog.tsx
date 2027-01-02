"use client";

import { createContext, useContext } from "react";
import type { ComponentProps, CSSProperties, ReactNode, Ref } from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { cn, takeOpenerSurface } from "@merino-ui/core";

export type DialogSize = "sm" | "md" | "lg";

export interface DialogProps {
  /** Controlled state. Pair with onOpenChange. */
  open?: boolean;
  /** Initial state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Set false to allow interacting with the page behind the dialog. Defaults to true. */
  modal?: boolean;
  children?: ReactNode;
}

const ModalContext = createContext(true);

/** State holder for a dialog; it renders no element. Compose it with the parts below. */
export function Dialog({ open, defaultOpen, onOpenChange, modal = true, children }: DialogProps) {
  return (
    <ModalContext value={modal}>
      <BaseDialog.Root
        open={open}
        defaultOpen={defaultOpen}
        modal={modal}
        onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
      >
        {children}
      </BaseDialog.Root>
    </ModalContext>
  );
}

export interface DialogTriggerProps extends Omit<
  BaseDialog.Trigger.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}

/** Opens the dialog. Pass render={<Button />} to use your own button. */
export function DialogTrigger({ className, ref, ...props }: DialogTriggerProps) {
  return (
    <BaseDialog.Trigger ref={ref} data-slot="dialog-trigger" className={className} {...props} />
  );
}

export interface DialogContentProps extends Omit<
  BaseDialog.Popup.Props,
  "className" | "style" | "ref" | "render"
> {
  size?: DialogSize;
  /** Shows the close button in the corner. Defaults to true. */
  showClose?: boolean;
  /** Name of the close button in the corner. Defaults to "Close". */
  closeLabel?: string;
  /** Where the dialog mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: ComponentProps<typeof BaseDialog.Portal>["container"];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

const sizeClass: Record<DialogSize, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-xl",
};

export function DialogContent({
  size = "md",
  showClose = true,
  closeLabel = "Close",
  container,
  className,
  children,
  ref,
  ...props
}: DialogContentProps) {
  const modal = useContext(ModalContext);
  return (
    <BaseDialog.Portal container={container}>
      {modal ? (
        <BaseDialog.Backdrop
          data-slot="dialog-backdrop"
          className={cn(
            "fixed inset-0 bg-scrim",
            "transition-opacity duration-(--merino-enter-fade) ease-(--merino-ease-enter)",
            "data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-(--merino-exit-fade) data-ending-style:ease-(--merino-ease-exit)",
          )}
        />
      ) : null}
      <BaseDialog.Viewport
        ref={takeOpenerSurface}
        data-slot="dialog-viewport"
        // Without a backdrop the viewport still spans the window, so it lets presses through.
        className={cn(
          "fixed inset-0 grid place-items-center overflow-y-auto p-4",
          !modal && "pointer-events-none",
        )}
      >
        <BaseDialog.Popup
          ref={ref}
          data-slot="dialog"
          data-pane="float"
          data-size={size}
          className={cn(
            "relative flex w-full flex-col gap-(--merino-gap-stack) rounded-overlay border border-(--merino-overlay-border) bg-surface-overlay p-(--merino-dialog-pad) text-fg shadow-(--merino-dialog-shadow)",
            "[transition:opacity_var(--merino-enter-fade)_var(--merino-ease-enter),translate_var(--merino-spring-enter),scale_var(--merino-spring-enter)]",
            "data-starting-style:translate-y-(--merino-enter-y) data-starting-style:scale-(--merino-enter-scale) data-starting-style:opacity-0",
            "data-ending-style:translate-y-(--merino-exit-y) data-ending-style:scale-(--merino-exit-scale) data-ending-style:opacity-0",
            "data-ending-style:[transition:opacity_var(--merino-exit-fade)_var(--merino-ease-exit),translate_var(--merino-exit-fade)_var(--merino-ease-exit),scale_var(--merino-exit-fade)_var(--merino-ease-exit)]",
            sizeClass[size],
            // Only while open: a panel fading out would still take presses meant for the page.
            !modal && "data-open:pointer-events-auto",
            className,
          )}
          {...props}
        >
          {children}
          {showClose ? (
            <BaseDialog.Close
              data-slot="dialog-close-icon"
              aria-label={closeLabel}
              className={cn(
                "absolute end-3 top-3 inline-flex size-(--merino-control-h-sm) cursor-pointer items-center justify-center rounded-button text-fg-muted",
                "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:bg-surface-hover hover:text-fg active:bg-surface-active",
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
            </BaseDialog.Close>
          ) : null}
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
}

export interface DialogTitleProps extends Omit<
  BaseDialog.Title.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLHeadingElement>;
}

/** Names the dialog. Every dialog needs one. */
export function DialogTitle({ className, ref, ...props }: DialogTitleProps) {
  return (
    <BaseDialog.Title
      ref={ref}
      data-slot="dialog-title"
      className={cn(
        "font-display pe-8 text-ui-lg leading-ui-title font-(--merino-weight-title) tracking-ui-title",
        className,
      )}
      {...props}
    />
  );
}

export interface DialogDescriptionProps extends Omit<
  BaseDialog.Description.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLParagraphElement>;
}

export function DialogDescription({ className, ref, ...props }: DialogDescriptionProps) {
  return (
    <BaseDialog.Description
      ref={ref}
      data-slot="dialog-description"
      className={cn("text-ui-base leading-ui-body text-fg-muted", className)}
      {...props}
    />
  );
}

export interface DialogFooterProps extends ComponentProps<"div"> {
  ref?: Ref<HTMLDivElement>;
}

/** Row for the dialog's actions; the primary action goes last. */
export function DialogFooter({ className, ref, ...props }: DialogFooterProps) {
  return (
    <div
      ref={ref}
      data-slot="dialog-footer"
      className={cn(
        "mt-2 flex flex-col-reverse gap-(--merino-gap-inline) sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

export interface DialogCloseProps extends Omit<
  BaseDialog.Close.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}

/** Closes the dialog. Pass render={<Button />} to use your own button. */
export function DialogClose({ className, ref, ...props }: DialogCloseProps) {
  return <BaseDialog.Close ref={ref} data-slot="dialog-close" className={className} {...props} />;
}
