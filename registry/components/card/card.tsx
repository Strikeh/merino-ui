"use client";

import type { ComponentProps, CSSProperties, ReactNode, Ref } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@merino-ui/core";

export type CardVariant = "outline" | "raised" | "ghost";
export type CardPadding = "none" | "sm" | "md" | "lg";
export type CardLayout = "stack" | "side";
export type CardMediaFrame = "edge" | "inset";
export type CardOverlaySide = "bottom" | "top";
export type CardOverlayGround = "melt" | "shade" | "none";

export interface CardProps extends Omit<
  useRender.ComponentProps<"div">,
  "className" | "style" | "ref"
> {
  /** Outline draws a hairline, raised adds a shadow, ghost has neither. Defaults to outline. */
  variant?: CardVariant;
  /** Inner space, scaled from the density token. Defaults to md. */
  padding?: CardPadding;
  /** Adds hover and press states. Use it when the card is a link or a button through render. */
  interactive?: boolean;
  /**
   * Side puts CardMedia beside the other parts: first child at the start, last child at the end. It
   * stacks them on a card under 420 px wide, and needs a width from its container. Defaults to stack.
   */
  layout?: CardLayout;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

const variantClass: Record<CardVariant, string> = {
  outline: "border-(--merino-card-border) bg-surface shadow-(--merino-card-shadow)",
  raised: "border-(--merino-card-border) bg-surface-raised shadow-ui-md",
  ghost: "border-transparent bg-transparent",
};

// Parts read --merino-card-p, so edge-to-edge media can cancel exactly the card's padding.
const paddingClass: Record<CardPadding, string> = {
  none: "[--merino-card-p:0px]",
  sm: "[--merino-card-p:calc(var(--merino-card-pad)*0.75)]",
  md: "[--merino-card-p:var(--merino-card-pad)]",
  lg: "[--merino-card-p:calc(var(--merino-card-pad)*1.5)]",
};

// A CardLink's press area is a layer over the whole card. Everything else that takes a press stands
// above it. An element the caller positioned keeps its position.
const linkCardClass = cn(
  "has-[[data-slot=card-link]]:hover:shadow-ui-lift",
  // A press on a control is not a press on the card.
  "has-[[data-slot=card-link]]:has-[:is(button,input,select,textarea):active]:scale-none!",
  "has-[[data-slot=card-link]]:[&_:is(a,button,input,select,textarea,summary,label,[role=button],[tabindex]):not([data-slot=card-link])]:z-[3]",
  "has-[[data-slot=card-link]]:[&_:is(a,button,input,select,textarea,summary,label,[role=button],[tabindex]):not([data-slot=card-link],.absolute,.fixed)]:relative",
);

/** A surface that groups related content. Compose it with the Card parts. */
export function Card({
  variant = "outline",
  padding = "md",
  interactive = false,
  layout = "stack",
  className,
  style,
  render,
  ref,
  children,
  ...props
}: CardProps) {
  const hooks = {
    "data-slot": "card",
    // Glass finds panels by this, since a part built on Card takes a slot name of its own.
    "data-pane": variant === "ghost" ? undefined : "",
    "data-variant": variant,
    "data-padding": padding,
    "data-interactive": interactive ? "true" : "false",
    "data-layout": layout,
  } as Record<`data-${string}`, string | undefined>;
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        ...hooks,
        style,
        className: cn(
          "relative flex flex-col gap-(--merino-gap-stack) overflow-hidden rounded-card border p-(--merino-card-p) text-start text-fg",
          "group/card",
          paddingClass[padding],
          variantClass[variant],
          linkCardClass,
          interactive && [
            "cursor-pointer no-underline",
            "transition-[background-color,border-color,box-shadow,scale] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
            "hover:bg-surface-hover hover:shadow-ui-lift active:bg-surface-active active:scale-(--merino-press-scale)",
            "pointer-coarse:min-h-(--merino-hit-min)",
          ],
          // The card is the container its own width is measured on; the body inside takes the padding.
          layout === "side" && "@container w-full gap-0 p-0",
          className,
        ),
        children:
          layout === "side" ? (
            // 418 px inside the two border pixels is a card 420 px wide.
            <div
              data-slot="card-body"
              className={cn(
                "relative flex min-w-0 flex-1 flex-col justify-center gap-(--merino-gap-stack) p-(--merino-card-p)",
                "@min-[418px]:has-[>[data-slot=card-media]]:min-h-[44cqw]",
                "@min-[418px]:has-[>[data-slot=card-media]:first-child]:ps-[calc(40%+var(--merino-card-p))]",
                "@min-[418px]:has-[>[data-slot=card-media]:last-child]:pe-[calc(40%+var(--merino-card-p))]",
              )}
            >
              {children}
            </div>
          ) : (
            children
          ),
      },
      props,
    ),
  });
}

export interface CardPartProps extends ComponentProps<"div"> {
  ref?: Ref<HTMLDivElement>;
}

/** Title, description and an optional action sit together at the top. */
export function CardHeader({ className, ref, ...props }: CardPartProps) {
  return (
    <div
      ref={ref}
      data-slot="card-header"
      className={cn(
        "grid grid-cols-[1fr_auto] items-start gap-x-(--merino-gap-inline) gap-y-1",
        className,
      )}
      {...props}
    />
  );
}

export interface CardTitleProps extends Omit<ComponentProps<"h3">, "ref"> {
  /** Heading level. Pick the one that fits the page outline. Defaults to h3. */
  as?: "h2" | "h3" | "h4";
  ref?: Ref<HTMLHeadingElement>;
}

export function CardTitle({ as: Tag = "h3", className, ref, ...props }: CardTitleProps) {
  return (
    <Tag
      ref={ref}
      data-slot="card-title"
      className={cn(
        "font-display text-ui-lg leading-ui-title font-(--merino-weight-title) tracking-ui-title",
        className,
      )}
      {...props}
    />
  );
}

export interface CardDescriptionProps extends Omit<ComponentProps<"p">, "ref"> {
  ref?: Ref<HTMLParagraphElement>;
}

export function CardDescription({ className, ref, ...props }: CardDescriptionProps) {
  return (
    <p
      ref={ref}
      data-slot="card-description"
      className={cn("col-start-1 text-ui-base leading-ui-body text-fg-muted", className)}
      {...props}
    />
  );
}

/** Sits in the header's right column, such as a menu button. */
export function CardAction({ className, ref, ...props }: CardPartProps) {
  return (
    <div
      ref={ref}
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  );
}

export function CardContent({ className, ref, ...props }: CardPartProps) {
  return (
    <div
      ref={ref}
      data-slot="card-content"
      className={cn("text-ui-base leading-ui-body", className)}
      {...props}
    />
  );
}

/** Row for the card's actions or metadata. */
export function CardFooter({ className, ref, ...props }: CardPartProps) {
  return (
    <div
      ref={ref}
      data-slot="card-footer"
      className={cn("flex flex-wrap items-center gap-(--merino-gap-inline)", className)}
      {...props}
    />
  );
}

export interface CardMediaProps extends CardPartProps {
  /** Edge runs to the card's border; inset stands 6 px inside it. Defaults to edge. */
  frame?: CardMediaFrame;
  /** Width over height, such as 1 or "16/10". The picture fills the box, which grows with a CardOverlay's words. */
  ratio?: number | string;
}

// Media with a ratio or a CardOverlay is a grid: the picture lies behind all three rows, a top
// overlay takes the first and a bottom one the last. The picture is out of the size calculation, so
// the ratio and the words decide the height. overflow-clip, unlike hidden, lets the words stretch it.
const filledClass = cn(
  "[&:is([data-ratio],:has(>[data-slot=card-overlay]))]:grid [&:is([data-ratio],:has(>[data-slot=card-overlay]))]:grid-cols-1",
  "[&:is([data-ratio],:has(>[data-slot=card-overlay]))]:grid-rows-[auto_1fr_auto] [&:is([data-ratio],:has(>[data-slot=card-overlay]))]:overflow-clip",
  "[&:is([data-ratio],:has(>[data-slot=card-overlay]))]:only:flex-1",
  "[&:is([data-ratio],:has(>[data-slot=card-overlay]))>img]:[grid-area:1/1/-1/-1] [&:is([data-ratio],:has(>[data-slot=card-overlay]))>img]:h-0",
  "[&:is([data-ratio],:has(>[data-slot=card-overlay]))>img]:min-h-full",
  "[&:is([data-ratio],:has(>[data-slot=card-overlay]))>img]:transition-[scale] [&:is([data-ratio],:has(>[data-slot=card-overlay]))>img]:duration-(--merino-dur-slow)",
  "group-hover/card:[&:is([data-ratio],:has(>[data-slot=card-overlay]))>img]:scale-(--merino-photo-zoom)",
  "data-ratio:aspect-(--merino-card-media-ratio)",
);

// Beside the words the media leaves the flow and takes the body's full height.
const sideClass = cn(
  "@min-[418px]:[[data-slot=card-body]>&]:absolute @min-[418px]:[[data-slot=card-body]>&]:aspect-auto @min-[418px]:[[data-slot=card-body]>&>img]:h-full",
);
const sideFrameClass: Record<CardMediaFrame, string> = {
  edge: cn(
    "@min-[418px]:[[data-slot=card-body]>&]:inset-y-0 @min-[418px]:[[data-slot=card-body]>&]:m-0 @min-[418px]:[[data-slot=card-body]>&]:w-[40%]",
    "@min-[418px]:[[data-slot=card-body]>&:first-child]:start-0 @min-[418px]:[[data-slot=card-body]>&:last-child]:end-0",
  ),
  inset: cn(
    "@min-[418px]:[[data-slot=card-body]>&]:inset-y-[6px] @min-[418px]:[[data-slot=card-body]>&]:m-0 @min-[418px]:[[data-slot=card-body]>&]:w-[calc(40%-6px)]",
    "@min-[418px]:[[data-slot=card-body]>&:first-child]:start-[6px] @min-[418px]:[[data-slot=card-body]>&:last-child]:end-[6px]",
  ),
};

const frameClass: Record<CardMediaFrame, string> = {
  edge: "-mx-(--merino-card-p) first:-mt-(--merino-card-p) last:-mb-(--merino-card-p)",
  inset:
    "mx-[calc(6px-var(--merino-card-p))] rounded-[max(2px,calc(var(--merino-radius-card)-6px))] first:mt-[calc(6px-var(--merino-card-p))] last:mb-[calc(6px-var(--merino-card-p))]",
};

/** A slot for an image or illustration that runs to the card's border or sits in a narrow frame. */
export function CardMedia({
  frame = "edge",
  ratio,
  className,
  style,
  ref,
  ...props
}: CardMediaProps) {
  return (
    <div
      ref={ref}
      data-slot="card-media"
      data-frame={frame}
      data-ratio={ratio === undefined ? undefined : ""}
      style={
        ratio === undefined
          ? style
          : ({ "--merino-card-media-ratio": ratio, ...style } as CSSProperties)
      }
      className={cn(
        "overflow-hidden [&>img]:block [&>img]:w-full [&>img]:object-cover",
        frameClass[frame],
        filledClass,
        sideClass,
        sideFrameClass[frame],
        className,
      )}
      {...props}
    />
  );
}

export interface CardOverlayProps extends CardPartProps {
  /** Which edge of the media it lies on. Defaults to bottom, for words; top is for chips and buttons. */
  side?: CardOverlaySide;
  /**
   * What lies between the photo and the words: melt blurs and darkens the photo, shade darkens it,
   * none leaves it bare. Defaults to melt at the bottom and none at the top.
   */
  ground?: CardOverlayGround;
}

// The ground is a grid item behind the words, not a positioned layer, so a CardLink's press area in
// the words still reaches the card. It reaches the rise beyond them, and longer text raises it. The
// extra pixel at the edge is clipped; without it a blur ends a row short of a photo on a half pixel.
const groundBase = cn(
  "before:pointer-events-none before:z-[-1] before:content-[''] before:[grid-area:1/1]",
  // Solid for people who ask for less transparency, more contrast or their own colours.
  "[@media(prefers-reduced-transparency:reduce),(prefers-contrast:more),(forced-colors:active)]:before:m-0",
  "[@media(prefers-reduced-transparency:reduce),(prefers-contrast:more),(forced-colors:active)]:before:bg-(--merino-photo-solid)",
  "[@media(prefers-reduced-transparency:reduce),(prefers-contrast:more),(forced-colors:active)]:before:bg-none",
  "[@media(prefers-reduced-transparency:reduce),(prefers-contrast:more),(forced-colors:active)]:before:[mask-image:none]",
  "[@media(prefers-reduced-transparency:reduce),(prefers-contrast:more),(forced-colors:active)]:before:[-webkit-backdrop-filter:none]",
  "[@media(prefers-reduced-transparency:reduce),(prefers-contrast:more),(forced-colors:active)]:before:[backdrop-filter:none]",
  "forced-colors:before:bg-[Canvas]",
);

const groundClass: Record<CardOverlayGround, string> = {
  melt: cn(
    groundBase,
    "before:bg-(--merino-photo-melt-tint) before:[-webkit-backdrop-filter:var(--merino-photo-melt-filter)] before:[backdrop-filter:var(--merino-photo-melt-filter)] before:[mask-image:var(--merino-photo-melt-mask)]",
    // A browser that cannot blur gets Shade.
    "not-supports-[backdrop-filter:blur(1px)]:before:bg-(image:--merino-photo-shade) not-supports-[backdrop-filter:blur(1px)]:before:[mask-image:none]",
  ),
  shade: cn(groundBase, "before:bg-(image:--merino-photo-shade)"),
  none: "",
};

const sideOverlayClass: Record<CardOverlaySide, { box: string; rise: string; content: string }> = {
  bottom: {
    box: "z-[1] self-end [grid-area:3/1]",
    rise: "mt-(--merino-photo-rise) before:-mt-(--merino-photo-rise) before:-mb-px",
    content: "flex-col gap-(--merino-gap-stack) p-(--merino-card-pad)",
  },
  top: {
    box: "z-[2] self-start [grid-area:1/1]",
    rise: "mb-(--merino-photo-rise) before:-mb-(--merino-photo-rise) before:-mt-px before:-scale-y-100",
    content:
      "flex-row flex-wrap items-center gap-1.5 p-2.5 [&>:last-child:not(:first-child)]:ms-auto",
  },
};

// On a photo, badges, toggles and secondary buttons are chips of one quiet fill.
const chipClass = cn(
  "[&_[data-slot=badge]:not([data-variant=solid])]:border-transparent [&_[data-slot=badge]:not([data-variant=solid])]:bg-(--merino-card-chip) [&_[data-slot=badge]:not([data-variant=solid])]:text-fg",
  "[&_[data-slot=button][data-variant=secondary]]:border-transparent [&_[data-slot=button][data-variant=secondary]]:bg-(--merino-card-chip)",
  "[&_[data-slot=toggle]]:bg-(--merino-card-chip) [&_[data-slot=toggle]:not([data-pressed])]:border-transparent",
  "[&_:is([data-slot=button][data-variant=secondary],[data-slot=toggle]):hover]:bg-[color-mix(in_oklch,var(--merino-card-chip),var(--merino-neutral-0)_12%)]",
  // Icon buttons keep a finger's width as well as its height.
  "pointer-coarse:[&_:is([data-slot=button],[data-slot=toggle])]:min-w-(--merino-hit-min)",
);

// A card with a CardLink: presses on the words go through to it, while controls, and the link
// itself, keep theirs.
const passThroughClass = cn(
  "in-[[data-slot=card]:has([data-slot=card-link])]:pointer-events-none",
  "[&_:is(a,button,input,select,textarea,summary,label,[role=button],[tabindex])]:pointer-events-auto",
);

/** Words, chips or buttons on the photo of a CardMedia, in the dark theme's colours. */
export function CardOverlay({
  side = "bottom",
  ground = side === "bottom" ? "melt" : "none",
  className,
  style,
  children,
  ref,
  ...props
}: CardOverlayProps) {
  const at = sideOverlayClass[side];
  return (
    <div
      ref={ref}
      data-slot="card-overlay"
      data-side={side}
      data-ground={ground}
      data-theme="dark"
      // Inline, because the theme sets these on the same element and would win over a class.
      style={
        {
          "--merino-fg-muted": "var(--merino-photo-fg-muted)",
          "--merino-card-chip":
            ground === "none" ? "var(--merino-photo-chip)" : "var(--merino-photo-wash)",
          ...style,
        } as CSSProperties
      }
      className={cn(
        "grid min-w-0 text-fg",
        at.box,
        ground !== "none" && at.rise,
        groundClass[ground],
        chipClass,
        passThroughClass,
        className,
      )}
      {...props}
    >
      <div
        data-slot="card-overlay-content"
        className={cn("flex min-w-0 [grid-area:1/1]", at.content)}
      >
        {children}
      </div>
    </div>
  );
}

export interface CardFact {
  label: string;
  value: ReactNode;
}

export interface CardFactsProps extends Omit<ComponentProps<"dl">, "ref" | "children"> {
  /** The values to show, each over its label. */
  items: ReadonlyArray<CardFact>;
  ref?: Ref<HTMLDListElement>;
}

/** A row of values with a label under each, as a description list. */
export function CardFacts({ items, className, ref, ...props }: CardFactsProps) {
  return (
    <dl
      ref={ref}
      data-slot="card-facts"
      className={cn("flex min-w-0 flex-wrap gap-x-4.5 gap-y-2", className)}
      {...props}
    >
      {items.map(({ label, value }) => (
        // Reversed on screen only: a screen reader hears the label first.
        <div key={label} data-slot="card-fact" className="flex min-w-0 flex-col-reverse">
          <dt className="text-ui-xs text-fg-muted">{label}</dt>
          <dd className="text-ui-base font-(--merino-weight-title) tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

// More parts than this would be too fine to count, so a longer run is drawn in proportion.
const MOST_PARTS = 20;
/** The width one part takes in the drawing. */
const PART = 10;

export interface CardProgressProps extends Omit<ComponentProps<"div">, "ref" | "children"> {
  /** How many are done, from 0 to max. */
  value: number;
  /** How many there are. Up to 20 are drawn one by one. */
  max: number;
  /** What a screen reader says, such as "6 of 9 parts read". Defaults to "6 of 9". */
  label?: string;
  ref?: Ref<HTMLDivElement>;
}

/** Progress as a full line over the parts that are done and a dot for each part still to come. */
export function CardProgress({ value, max, label, className, ref, ...props }: CardProgressProps) {
  const total = Math.max(1, Math.round(max));
  const done = Math.min(total, Math.max(0, value));
  const count = Math.min(total, MOST_PARTS);
  const full = Math.round((done / total) * count);
  const width = count * PART;
  return (
    <div
      ref={ref}
      data-slot="card-progress"
      role="img"
      aria-label={label ?? `${done} of ${total}`}
      className={cn("flex w-fit max-w-full text-fg", className)}
      {...props}
    >
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${width} 12`}
        width={width}
        height={12}
        // Progress runs in reading order, so the drawing turns round with a right-to-left page.
        className="h-auto max-w-full overflow-visible [[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:-scale-x-100"
      >
        {Array.from({ length: count }, (_, index) =>
          index < full ? (
            // The parts touch, and their round ends close the joins into one line.
            <path
              key={index}
              data-part="done"
              d={`M${index * PART + 1} 6H${(index + 1) * PART + (index + 1 < full ? 1 : -2)}`}
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          ) : (
            <circle
              key={index}
              data-part="open"
              cx={index * PART + PART / 2}
              cy={6}
              r={1.75}
              fill="currentColor"
              className="text-fg-muted"
            />
          ),
        )}
      </svg>
    </div>
  );
}

export interface CardLinkProps extends Omit<
  useRender.ComponentProps<"a">,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLAnchorElement>;
}

/** A link, usually in the title, that the whole card follows. Buttons on the card keep their own press. */
export function CardLink({ className, render, ref, ...props }: CardLinkProps) {
  return useRender({
    defaultTagName: "a",
    render,
    ref,
    props: mergeProps<"a">(
      {
        ...({ "data-slot": "card-link" } as Record<`data-${string}`, string>),
        className: cn(
          "no-underline after:absolute after:inset-0 after:z-[1] after:content-['']",
          className,
        ),
      },
      props,
    ),
  });
}
