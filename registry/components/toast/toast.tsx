"use client";

import {
  useImperativeHandle,
  useMemo,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import { useDirection } from "@base-ui/react/direction-provider";
import { Toast as BaseToast } from "@base-ui/react/toast";
import { cn, useElementDirection, type TextDirection } from "@merino-ui/core";
import { Spinner } from "../spinner/spinner";

export type ToastTone = "neutral" | "success" | "warning" | "danger" | "info";

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  tone?: ToastTone;
  /** Milliseconds before it closes on its own. 0 keeps it until dismissed. Defaults to the provider's. */
  timeout?: number;
  /** An urgent toast interrupts screen readers; the default waits for a pause. */
  urgent?: boolean;
  action?: { label: string; onClick: () => void };
  onClose?: () => void;
}

/** One state of a promise toast: a title, or a title with a description and its own timeout. */
export type ToastMessage =
  string | Pick<ToastOptions, "title" | "description" | "timeout" | "action">;

export interface ToastPromiseOptions<T> {
  /** Shown while the task runs, such as "Saving invoice". The toast stays until the task ends. */
  working: ToastMessage;
  /** Shown with the success tone once the task resolves, such as "Invoice saved". */
  done: ToastMessage | ((value: T) => ToastMessage);
  /** Shown with the danger tone if the task rejects, such as "Could not save". It stays until dismissed. */
  failed: ToastMessage | ((error: unknown) => ToastMessage);
  /** Label of the action that runs the task again in the same toast. Pass null for none. Defaults to "Try again". */
  retryLabel?: string | null;
}

export interface ToastProviderProps extends Omit<
  ComponentProps<"div">,
  "className" | "style" | "ref" | "children"
> {
  children?: ReactNode;
  /** Most toasts shown at once; older ones wait. Defaults to 3. */
  limit?: number;
  /** Default milliseconds before a toast closes. Defaults to 5000. */
  timeout?: number;
  /** Where the toasts mount. Pass an element inside a themed subtree to inherit its theme. */
  container?: ComponentProps<typeof BaseToast.Portal>["container"];
  /** Accessible name of the toast region. */
  label?: string;
  /** Accessible name of the button that closes a toast. Defaults to "Dismiss notification". */
  closeLabel?: string;
  /** What useToast returns, for the component that renders the provider and so cannot call it. */
  apiRef?: Ref<ToastApi>;
  /** Renders the toast region as another element. */
  render?: BaseToast.Viewport.Props["render"];
  className?: string;
  style?: CSSProperties;
  /** The toast region element. */
  ref?: Ref<HTMLDivElement>;
}

const toneIcon: Record<Exclude<ToastTone, "neutral">, ReactNode> = {
  success: <path d="m3.5 8.5 3 3 6-7" />,
  warning: <path d="M8 3.5v5M8 11.5v.01" />,
  danger: <path d="m4.5 4.5 7 7m0-7-7 7" />,
  info: <path d="M8 7.5v4M8 4.5v.01" />,
};

const toneClass: Record<ToastTone, string> = {
  neutral: "",
  success: "text-success-text",
  warning: "text-warning-text",
  danger: "text-danger-text",
  info: "text-info-text",
};

const toneSurface: Record<ToastTone, string> = {
  neutral: "bg-surface-active text-fg-muted",
  success: "bg-success-subtle text-success-text",
  warning: "bg-warning-subtle text-warning-text",
  danger: "bg-danger-subtle text-danger-text",
  info: "bg-info-subtle text-info-text",
};

/** Base UI's type for a toast that waits on work: it never times out while it has this type. */
const WORKING = "loading";

function ToastList({ direction, closeLabel }: { direction: TextDirection; closeLabel: string }) {
  const { toasts } = BaseToast.useToastManager();
  return toasts.map((toast) => {
    const working = toast.type === WORKING;
    const tone = working ? "neutral" : ((toast.type as ToastTone | undefined) ?? "neutral");
    return (
      <BaseToast.Root
        key={toast.id}
        toast={toast}
        // Down, or on towards the edge the toasts stand at.
        swipeDirection={["down", direction === "rtl" ? "left" : "right"]}
        data-slot="toast"
        data-tone={tone}
        data-state={toast.transitionStatus === "ending" ? "closed" : "open"}
        data-working={working || undefined}
        className={cn(
          "pointer-events-auto relative flex w-full items-start gap-3 rounded-toast border border-(--merino-overlay-border) bg-surface-overlay p-3 text-fg shadow-(--merino-toast-shadow) select-none",
          // Set as transform, not translate: Base UI follows the pointer with an inline transform, which
          // replaces this one while swiping but would add to a translate.
          "[transform:translate(var(--toast-swipe-movement-x,0px),var(--toast-swipe-movement-y,0px))]",
          "[transition:opacity_var(--merino-enter-fade)_var(--merino-ease-enter),translate_var(--merino-spring-enter),transform_var(--merino-spring-enter)]",
          "data-starting-style:translate-y-[calc(var(--merino-enter-y)*4)] data-starting-style:opacity-0",
          // Past the limit it is inert, so on show its buttons would do nothing.
          "data-limited:hidden",
          "data-ending-style:translate-y-(--merino-exit-y) data-ending-style:opacity-0",
          "data-ending-style:[transition:opacity_var(--merino-exit-fade)_var(--merino-ease-exit),translate_var(--merino-exit-fade)_var(--merino-ease-exit),transform_var(--merino-exit-fade)_var(--merino-ease-exit)]",
        )}
      >
        <BaseToast.Content
          data-slot="toast-content"
          className="flex min-w-0 flex-1 items-start gap-3"
        >
          <span
            data-slot="toast-icon"
            aria-hidden="true"
            className={cn(
              "mt-px inline-flex size-5 shrink-0 items-center justify-center rounded-full",
              working ? "text-track-on" : toneSurface[tone],
            )}
          >
            {working ? (
              <Spinner className="text-current" />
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
            )}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <BaseToast.Title
              data-slot="toast-title"
              className="font-display text-ui-base leading-ui-body font-(--merino-weight-title)"
            />
            <BaseToast.Description
              data-slot="toast-description"
              className="text-ui-sm leading-ui-body text-fg-muted"
            />
            {toast.actionProps ? (
              <BaseToast.Action
                data-slot="toast-action"
                className={cn(
                  "mt-1.5 -ms-1 inline-flex h-(--merino-control-h-sm) w-fit cursor-pointer items-center rounded-button px-2 text-ui-sm font-medium",
                  "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:bg-surface-hover active:bg-surface-active",
                  tone === "neutral" ? "text-accent-text" : toneClass[tone],
                )}
              />
            ) : null}
          </div>
          <BaseToast.Close
            data-slot="toast-close"
            aria-label={closeLabel}
            className="-me-1 -mt-1 inline-flex size-(--merino-control-h-sm) shrink-0 cursor-pointer items-center justify-center rounded-button text-fg-muted transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:bg-surface-hover hover:text-fg active:bg-surface-active pointer-coarse:size-(--merino-hit-min)"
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
          </BaseToast.Close>
        </BaseToast.Content>
      </BaseToast.Root>
    );
  });
}

function ToastApiHandle({ apiRef }: { apiRef: Ref<ToastApi> }) {
  const toast = useToast();
  useImperativeHandle(apiRef, () => toast, [toast]);
  return null;
}

/** Mounts the toast region once, near the root of the app. Call useToast below it. */
export function ToastProvider({
  children,
  limit = 3,
  timeout = 5000,
  container,
  label = "Notifications",
  closeLabel = "Dismiss notification",
  apiRef,
  render,
  className,
  style,
  ref,
  ...rest
}: ToastProviderProps) {
  const [direction, viewportRef] = useElementDirection(useDirection(), ref);
  return (
    <BaseToast.Provider limit={limit} timeout={timeout}>
      {children}
      {apiRef ? <ToastApiHandle apiRef={apiRef} /> : null}
      <BaseToast.Portal container={container}>
        <BaseToast.Viewport
          ref={viewportRef}
          render={render}
          data-slot="toast-viewport"
          aria-label={label}
          {...rest}
          style={style}
          className={cn(
            "pointer-events-none fixed inset-x-4 bottom-4 z-50 mx-auto flex flex-col gap-2 sm:inset-x-auto sm:end-4 sm:w-96",
            className,
          )}
        >
          <ToastList direction={direction} closeLabel={closeLabel} />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

export interface ToastApi {
  /** Shows a toast and returns its id. */
  add: (options: ToastOptions) => string;
  /** Closes one toast by id, or every toast without an id. */
  close: (id?: string) => void;
  /**
   * Runs the task and shows one toast that follows it: working, then done or failed. A failed toast
   * offers Try again, which runs the task again in the same toast. Returns the toast's id.
   */
  promise: <T>(task: () => Promise<T>, options: ToastPromiseOptions<T>) => string;
}

function messageOptions(message: ToastMessage) {
  return typeof message === "string"
    ? { title: message, description: undefined, action: undefined }
    : message;
}

/** The returned object is stable, so it is safe in an effect's dependency list. */
export function useToast(): ToastApi {
  const { add, close, update } = BaseToast.useToastManager();
  return useMemo(
    () => ({
      add: ({ tone, urgent, action, title, description, timeout, onClose }) =>
        add({
          title,
          description,
          timeout,
          onClose,
          type: tone,
          priority: urgent ? "high" : "low",
          actionProps: action ? { children: action.label, onClick: action.onClick } : undefined,
        }),
      close: (id) => close(id),
      promise: (task, { working, done, failed, retryLabel = "Try again" }) => {
        const workingUpdate = () => {
          const { title, description } = messageOptions(working);
          return {
            title,
            description,
            type: WORKING,
            priority: "low" as const,
            actionProps: undefined,
          };
        };
        const id = add(workingUpdate());
        const run = () => {
          // A task that throws before returning a promise fails the toast the same way.
          Promise.resolve()
            .then(task)
            .then(
              (value) => {
                const message = messageOptions(typeof done === "function" ? done(value) : done);
                update(id, {
                  title: message.title,
                  description: message.description,
                  type: "success",
                  priority: "low",
                  timeout: message.timeout,
                  actionProps: message.action
                    ? { children: message.action.label, onClick: message.action.onClick }
                    : undefined,
                });
              },
              (error: unknown) => {
                const message = messageOptions(
                  typeof failed === "function" ? failed(error) : failed,
                );
                const action =
                  message.action ??
                  (retryLabel === null
                    ? undefined
                    : {
                        label: retryLabel,
                        onClick: () => {
                          update(id, workingUpdate());
                          run();
                        },
                      });
                update(id, {
                  title: message.title,
                  description: message.description,
                  type: "danger",
                  priority: "high",
                  // A failure waits for the person: it has a way out and must not slip away.
                  timeout: message.timeout ?? 0,
                  actionProps: action
                    ? { children: action.label, onClick: action.onClick }
                    : undefined,
                });
              },
            );
        };
        run();
        return id;
      },
    }),
    [add, close, update],
  );
}
