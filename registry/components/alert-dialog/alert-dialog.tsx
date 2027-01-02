"use client";

import {
  createContext,
  use,
  useRef,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { cn, takeOpenerSurface } from "@merino-ui/core";
import { Button } from "../button/button";

export type AlertDialogSize = "sm" | "md";
export type AlertDialogIconTone = "danger" | "warning" | "neutral";

/** Lets Cancel hand itself to the popup as the element that takes focus first. */
const CancelRefContext = createContext<RefObject<HTMLElement | null> | null>(null);

export interface AlertDialogProps {
  /** Controlled state. Pair with onOpenChange. */
  open?: boolean;
  /** Initial state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

/** State holder for an alert dialog; it renders no element. Compose it with the parts below. */
export function AlertDialog({ open, defaultOpen, onOpenChange, children }: AlertDialogProps) {
  const cancelRef = useRef<HTMLElement | null>(null);
  return (
    <CancelRefContext value={cancelRef}>
      <BaseAlertDialog.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
      >
        {children}
      </BaseAlertDialog.Root>
    </CancelRefContext>
  );
}

export interface AlertDialogTriggerProps extends Omit<
  BaseAlertDialog.Trigger.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}

/** Opens the alert dialog. Pass render={<Button />} to use your own button. */
export function AlertDialogTrigger({ className, ref, ...props }: AlertDialogTriggerProps) {
  return (
    <BaseAlertDialog.Trigger
      ref={ref}
      data-slot="alert-dialog-trigger"
      className={className}
      {...props}
    />
  );
}

export interface AlertDialogContentProps extends Omit<
  BaseAlertDialog.Popup.Props,
  "className" | "style" | "ref" | "render"
> {
  /** Maximum width. Defaults to sm. */
  size?: AlertDialogSize;
  /** Where the dialog mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: ComponentProps<typeof BaseAlertDialog.Portal>["container"];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

const sizeClass: Record<AlertDialogSize, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
};

/** Focus starts on AlertDialogCancel unless initialFocus says otherwise. There is no corner close button and an outside press does not dismiss. */
export function AlertDialogContent({
  size = "sm",
  container,
  className,
  initialFocus,
  ref,
  ...props
}: AlertDialogContentProps) {
  const cancelRef = use(CancelRefContext);
  return (
    <BaseAlertDialog.Portal container={container}>
      <BaseAlertDialog.Backdrop
        data-slot="alert-dialog-backdrop"
        className={cn(
          "fixed inset-0 bg-scrim",
          "transition-opacity duration-(--merino-enter-fade) ease-(--merino-ease-enter)",
          "data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-(--merino-exit-fade) data-ending-style:ease-(--merino-ease-exit)",
        )}
      />
      <BaseAlertDialog.Viewport
        ref={takeOpenerSurface}
        data-slot="alert-dialog-viewport"
        className="fixed inset-0 grid place-items-center overflow-y-auto p-4"
      >
        <BaseAlertDialog.Popup
          ref={ref}
          data-slot="alert-dialog"
          data-size={size}
          initialFocus={initialFocus ?? cancelRef ?? undefined}
          className={cn(
            "relative flex w-full flex-col gap-(--merino-gap-stack) rounded-overlay border border-(--merino-overlay-border) bg-surface-overlay p-(--merino-dialog-pad) text-fg shadow-(--merino-dialog-shadow)",
            "[transition:opacity_var(--merino-enter-fade)_var(--merino-ease-enter),translate_var(--merino-spring-enter),scale_var(--merino-spring-enter)]",
            "data-starting-style:translate-y-(--merino-enter-y) data-starting-style:scale-(--merino-enter-scale) data-starting-style:opacity-0",
            "data-ending-style:translate-y-(--merino-exit-y) data-ending-style:scale-(--merino-exit-scale) data-ending-style:opacity-0",
            "data-ending-style:[transition:opacity_var(--merino-exit-fade)_var(--merino-ease-exit),translate_var(--merino-exit-fade)_var(--merino-ease-exit),scale_var(--merino-exit-fade)_var(--merino-ease-exit)]",
            sizeClass[size],
            className,
          )}
          {...props}
        />
      </BaseAlertDialog.Viewport>
    </BaseAlertDialog.Portal>
  );
}

export interface AlertDialogIconProps extends ComponentProps<"span"> {
  /** Colours the tile. Defaults to danger. */
  tone?: AlertDialogIconTone;
  ref?: Ref<HTMLSpanElement>;
}

const iconToneClass: Record<AlertDialogIconTone, string> = {
  danger: "border-(--merino-control-edge) bg-danger-subtle text-danger-text",
  warning: "border-(--merino-control-edge) bg-warning-subtle text-warning-text",
  neutral: "border-(--merino-control-edge) bg-fill text-fg-muted",
};

/** A soft tile for an icon above the title. It is hidden from assistive technology: the title carries the meaning. */
export function AlertDialogIcon({
  tone = "danger",
  className,
  ref,
  ...props
}: AlertDialogIconProps) {
  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="alert-dialog-icon"
      data-tone={tone}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-control border [&_svg]:size-5",
        iconToneClass[tone],
        className,
      )}
      {...props}
    />
  );
}

export interface AlertDialogTitleProps extends Omit<
  BaseAlertDialog.Title.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLHeadingElement>;
}

/** Names the dialog with the question being asked. Every alert dialog needs one. */
export function AlertDialogTitle({ className, ref, ...props }: AlertDialogTitleProps) {
  return (
    <BaseAlertDialog.Title
      ref={ref}
      data-slot="alert-dialog-title"
      className={cn(
        "font-display text-ui-lg leading-ui-title font-(--merino-weight-title) tracking-ui-title",
        className,
      )}
      {...props}
    />
  );
}

export interface AlertDialogDescriptionProps extends Omit<
  BaseAlertDialog.Description.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLParagraphElement>;
}

/** Says what the action does to what. Read aloud with the title when the dialog opens. */
export function AlertDialogDescription({ className, ref, ...props }: AlertDialogDescriptionProps) {
  return (
    <BaseAlertDialog.Description
      ref={ref}
      data-slot="alert-dialog-description"
      className={cn("text-ui-base leading-ui-body text-fg-muted", className)}
      {...props}
    />
  );
}

export interface AlertDialogFooterProps extends ComponentProps<"div"> {
  ref?: Ref<HTMLDivElement>;
}

/** Row for Cancel and the confirming action. Put Cancel first and the action last. */
export function AlertDialogFooter({ className, ref, ...props }: AlertDialogFooterProps) {
  return (
    <div
      ref={ref}
      data-slot="alert-dialog-footer"
      className={cn(
        "mt-2 flex flex-col-reverse gap-(--merino-gap-inline) sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

export interface AlertDialogCancelProps extends Omit<
  BaseAlertDialog.Close.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}

/** Closes without acting, and is where focus starts. It is Button's secondary look unless render names another element. */
export function AlertDialogCancel({ className, render, ref, ...props }: AlertDialogCancelProps) {
  const cancelRef = use(CancelRefContext);
  return (
    <BaseAlertDialog.Close
      ref={(node) => {
        if (cancelRef) cancelRef.current = node;
        if (typeof ref === "function") return ref(node);
        if (ref) ref.current = node;
      }}
      data-slot="alert-dialog-cancel"
      className={className}
      render={render ?? <Button variant="secondary" />}
      {...props}
    />
  );
}

export interface AlertDialogActionProps extends Omit<
  BaseAlertDialog.Close.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * The confirming button. Its label names the action, such as "Delete project". Run the action in
 * onClick; the dialog then closes. It is Button's destructive look unless render names another element.
 */
export function AlertDialogAction({ className, render, ref, ...props }: AlertDialogActionProps) {
  return (
    <BaseAlertDialog.Close
      ref={ref}
      data-slot="alert-dialog-action"
      className={className}
      render={render ?? <Button variant="destructive" />}
      {...props}
    />
  );
}
