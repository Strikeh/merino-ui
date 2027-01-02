"use client";

import {
  Children,
  createContext,
  useContext,
  type ComponentProps,
  type CSSProperties,
  type Ref,
} from "react";
import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { cn, useUiComponents } from "@merino-ui/core";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type AvatarShape = "circle" | "square";
export type AvatarStatusTone = "neutral" | "success" | "warning" | "danger";

const sizeClass: Record<AvatarSize, string> = {
  xs: "size-5 text-[length:9px]",
  sm: "size-7 text-ui-xs",
  md: "size-9 text-ui-sm",
  lg: "size-12 text-ui-lg",
  xl: "size-16 text-ui-2xl",
};

/**
 * How far each avatar of a group slides under the next. At xs and sm the initials are also a little
 * smaller: at full size a wide pair such as WM is wider than what the next avatar leaves free.
 */
const overlapClass: Record<AvatarSize, string> = {
  xs: "[--avatar-overlap:0.125rem] [&_[data-slot=avatar-fallback]]:text-[0.85em]",
  sm: "[--avatar-overlap:0.25rem] [&_[data-slot=avatar-fallback]]:text-[0.85em]",
  md: "[--avatar-overlap:0.375rem]",
  lg: "[--avatar-overlap:0.625rem]",
  xl: "[--avatar-overlap:0.875rem]",
};

const dotClass: Record<AvatarSize, string> = {
  xs: "size-1.5",
  sm: "size-2",
  md: "size-2.5",
  lg: "size-3",
  xl: "size-4",
};

const statusColor: Record<AvatarStatusTone, string> = {
  neutral: "bg-fg-subtle",
  success: "bg-(--merino-success-mark,var(--merino-success))",
  warning: "bg-(--merino-warning-mark,var(--merino-warning))",
  danger: "bg-(--merino-danger-mark,var(--merino-danger))",
};

const ShapeContext = createContext<AvatarShape>("circle");

export interface AvatarProps extends Omit<BaseAvatar.Root.Props, "className" | "style" | "ref"> {
  size?: AvatarSize;
  shape?: AvatarShape;
  /** Shows a presence dot on the corner. The dot is hidden from assistive technology; name the status in `statusLabel`. */
  status?: AvatarStatusTone;
  /** Accessible text for the status dot, such as "Online". Required with `status`. */
  statusLabel?: string;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLSpanElement>;
}

/** Container for an image and its fallback. Compose it with AvatarImage and AvatarFallback. */
export function Avatar({
  size = "md",
  shape = "circle",
  status,
  statusLabel,
  className,
  style,
  children,
  ref,
  ...props
}: AvatarProps) {
  return (
    <ShapeContext.Provider value={shape}>
      <BaseAvatar.Root
        ref={ref}
        data-slot="avatar"
        data-size={size}
        data-shape={shape}
        style={style}
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center align-middle font-(--merino-weight-medium) select-none",
          "bg-surface-active text-fg",
          shape === "circle" ? "rounded-full" : "rounded-button",
          sizeClass[size],
          className,
        )}
        {...props}
      >
        {children}
        {status ? (
          <span
            data-slot="avatar-status"
            data-tone={status}
            role="img"
            aria-label={statusLabel}
            className={cn(
              "absolute end-0 bottom-0 rounded-full ring-2 ring-(--merino-glass-stuck,var(--merino-bg))",
              statusColor[status],
              dotClass[size],
            )}
          />
        ) : null}
      </BaseAvatar.Root>
    </ShapeContext.Provider>
  );
}

export interface AvatarImageProps extends Omit<
  BaseAvatar.Image.Props,
  "className" | "ref" | "alt" | "src"
> {
  /**
   * Picture address. A string only: the app's image component takes a URL, and React's experimental
   * types (which Next.js loads) would otherwise let a Blob through.
   */
  src?: string;
  /** Describes the person. Pass an empty string when the name is written next to the avatar. */
  alt: string;
  className?: string;
  ref?: Ref<HTMLImageElement>;
}

/** The picture. It renders through the app's image component (see UiProvider), and shows the fallback if it fails to load. */
export function AvatarImage({ className, alt, src, ref, ...props }: AvatarImageProps) {
  const { Image } = useUiComponents();
  const shape = useContext(ShapeContext);
  return (
    <BaseAvatar.Image
      ref={ref}
      keepMounted
      data-slot="avatar-image"
      className={cn(
        "size-full object-cover",
        shape === "circle" ? "rounded-full" : "rounded-button",
        "data-error:hidden data-loading:hidden",
        className,
      )}
      render={(imageProps) => (
        <Image {...imageProps} src={typeof src === "string" ? src : ""} alt={alt} />
      )}
      src={src}
      {...props}
    />
  );
}

export interface AvatarFallbackProps extends Omit<BaseAvatar.Fallback.Props, "className" | "ref"> {
  className?: string;
  ref?: Ref<HTMLSpanElement>;
}

/** Shown while the image loads, and when it is missing or fails. Usually initials. */
export function AvatarFallback({ className, ref, ...props }: AvatarFallbackProps) {
  return (
    <BaseAvatar.Fallback
      ref={ref}
      data-slot="avatar-fallback"
      className={cn("inline-flex size-full items-center justify-center uppercase", className)}
      {...props}
    />
  );
}

export interface AvatarGroupProps extends Omit<
  ComponentProps<"div">,
  "ref" | "role" | "aria-label"
> {
  /** Names the set for assistive technology, such as "Project members". Required. */
  label: string;
  /** Most avatars shown before the rest collapse into a +N count. Defaults to 4. */
  max?: number;
  /** What a screen reader says for the +N count. Defaults to "3 more". */
  moreLabel?: (hidden: number) => string;
  size?: AvatarSize;
  ref?: Ref<HTMLDivElement>;
}

/** Overlapping stack of avatars. Children beyond `max` collapse into a +N count. */
export function AvatarGroup({
  label,
  max = 4,
  moreLabel = (hidden) => `${hidden} more`,
  size = "md",
  className,
  style,
  children,
  ref,
  ...props
}: AvatarGroupProps) {
  const all = Children.toArray(children);
  const shown = all.slice(0, max);
  const hidden = all.length - shown.length;
  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      data-slot="avatar-group"
      data-cover=""
      data-size={size}
      style={style}
      className={cn(
        "inline-flex items-center *:ring-2 *:ring-(--merino-glass-stuck,var(--merino-bg)) *:not-first:-ms-(--avatar-overlap) [&_[data-slot=avatar-status]]:hidden",
        // Initials sit in the middle of the part the next avatar and its 2 px ring leave free.
        "[&>:not(:last-child)>[data-slot=avatar-fallback]]:pe-[calc(var(--avatar-overlap)+2px)]",
        overlapClass[size],
        className,
      )}
      {...props}
    >
      {shown}
      {hidden > 0 ? (
        <span
          data-slot="avatar-overflow"
          data-size={size}
          className={cn(
            "relative inline-flex shrink-0 items-center justify-center rounded-full bg-surface-active font-(--merino-weight-medium) text-fg tabular-nums",
            sizeClass[size],
          )}
        >
          <span aria-hidden="true" dir="ltr">
            +{hidden}
          </span>
          <span className="sr-only">{moreLabel(hidden)}</span>
        </span>
      ) : null}
    </div>
  );
}
