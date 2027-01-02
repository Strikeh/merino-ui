"use client";

import type { CSSProperties, ReactNode, Ref } from "react";
import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { cn, findableSliderInput, sliderFingerGuard, useElementDirection } from "@merino-ui/core";
import type { ControlSize } from "@merino-ui/core";

export interface SliderProps extends Omit<
  BaseSlider.Root.Props<number | readonly number[]>,
  | "className"
  | "style"
  | "ref"
  | "children"
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "onValueCommitted"
  | "render"
> {
  /** One number for a single thumb, an array for a range. */
  value?: number | readonly number[];
  defaultValue?: number | readonly number[];
  onValueChange?: (value: number | readonly number[]) => void;
  /** Called once when a drag or key press ends. */
  onValueCommitted?: (value: number | readonly number[]) => void;
  size?: ControlSize;
  /** Visible label above the track. Without one, pass aria-label or aria-labelledby. */
  label?: ReactNode;
  /** Shows the current value, or the range, next to the label. */
  showValue?: boolean;
  /** Names each thumb of a range, such as ["Minimum price", "Maximum price"]. */
  thumbLabels?: readonly string[];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

const trackSize: Record<ControlSize, string> = {
  sm: "[--merino-slider-track:4px] [--merino-slider-thumb:14px]",
  md: "[--merino-slider-track:6px] [--merino-slider-thumb:18px]",
  lg: "[--merino-slider-track:8px] [--merino-slider-thumb:22px]",
};

/**
 * Ends a thumb's touch area halfway to the next thumb of a range, so a finger takes the one whose middle is
 * nearest and not the one that moved last. At the minimum two thumbs share their areas instead: only the
 * upper one can leave from there. At the maximum Base UI itself gives a press on either to the lower one.
 */
function touchLimits(
  { values, min, max, orientation }: BaseSlider.Thumb.State,
  index: number,
): CSSProperties {
  const [below, own, above] = [values[index - 1], values[index] ?? min, values[index + 1]];
  const halfOf = (distance: number) =>
    `min(var(--merino-slider-reach), ${(distance / (max - min)) * 50}${orientation === "vertical" ? "cqh" : "cqw"})`;
  return {
    ...(below !== undefined && own > min ? { "--merino-slider-down": halfOf(own - below) } : {}),
    ...(above !== undefined ? { "--merino-slider-up": halfOf(above - own) } : {}),
  } as CSSProperties;
}

export function Slider({
  size = "md",
  label,
  showValue = false,
  thumbLabels,
  value,
  defaultValue,
  onValueChange,
  onValueCommitted,
  min = 0,
  max = 100,
  orientation = "horizontal",
  className,
  ref,
  "aria-label": ariaLabel,
  ...props
}: SliderProps) {
  const initial = value ?? defaultValue ?? min;
  const thumbs = Array.isArray(initial) ? initial.length : 1;
  const vertical = orientation === "vertical";
  const hasHeader = label !== undefined || showValue;
  const inherited = useDirection();
  const [direction, directionRef] = useElementDirection(inherited);

  return (
    <BaseSlider.Root
      ref={ref}
      data-slot="slider"
      data-size={size}
      min={min}
      max={max}
      orientation={orientation}
      thumbAlignment="center"
      {...(value !== undefined ? { value } : {})}
      {...(defaultValue !== undefined ? { defaultValue } : {})}
      onValueChange={onValueChange ? (next) => onValueChange(next) : undefined}
      onValueCommitted={onValueCommitted ? (next) => onValueCommitted(next) : undefined}
      className={cn(
        "group/slider flex touch-none flex-col gap-2 select-none",
        trackSize[size],
        vertical && "h-full min-h-40 items-center",
        className,
      )}
      {...props}
    >
      {hasHeader ? (
        <div data-slot="slider-header" className="flex items-baseline justify-between gap-3">
          {label !== undefined ? (
            <BaseSlider.Label
              data-slot="slider-label"
              className="text-(length:--merino-label-size) font-(--merino-label-weight) text-fg font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
            >
              {label}
            </BaseSlider.Label>
          ) : (
            <span />
          )}
          {showValue ? (
            <BaseSlider.Value
              data-slot="slider-value"
              className="text-ui-sm text-fg-muted tabular-nums"
            />
          ) : null}
        </div>
      ) : null}
      {/* A vertical slider looks the same on a right-to-left page, but Base UI would swap its Left and Right
          keys there, so it keeps the direction the app gave Base UI. */}
      <DirectionProvider direction={vertical ? inherited : direction}>
        <BaseSlider.Control
          ref={directionRef}
          data-slot="slider-control"
          className={cn(
            "relative flex items-center",
            vertical
              ? "h-full w-(--merino-slider-thumb) flex-col py-[calc(var(--merino-slider-thumb)/2)]"
              : "h-(--merino-slider-thumb) -mx-[calc(var(--merino-slider-thumb)/2)] w-[calc(100%+var(--merino-slider-thumb))] px-[calc(var(--merino-slider-thumb)/2)]",
            "pointer-coarse:min-h-(--merino-hit-min) pointer-coarse:min-w-(--merino-hit-min)",
            // touchLimits gives distances as shares of the track, which is as long as this container's content box.
            // On the track itself, beside contain-layout, it would make Chromium draw a thumb up to 1px off.
            "pointer-coarse:[container-type:size]",
            "data-disabled:cursor-not-allowed data-disabled:opacity-60",
          )}
        >
          <BaseSlider.Track
            data-slot="slider-track"
            className={cn(
              // At either end the thumb's touch area can reach past the screen's edge. contain-layout keeps the
              // page, or a scroller around the slider, from gaining that width.
              "relative rounded-full bg-fill-hover contain-layout",
              // Over the track: a border of its own would take from its few pixels.
              "after:pointer-events-none after:absolute after:inset-0 after:rounded-full after:border after:border-(--merino-control-edge) after:content-['']",
              vertical ? "h-full w-(--merino-slider-track)" : "h-(--merino-slider-track) w-full",
            )}
          >
            <BaseSlider.Indicator
              data-slot="slider-indicator"
              className="rounded-full bg-track-on group-data-disabled/slider:bg-fg-disabled"
            />
            {Array.from({ length: thumbs }, (_, index) => (
              <BaseSlider.Thumb
                key={index}
                index={index}
                data-slot="slider-thumb"
                inputRef={findableSliderInput}
                style={(state) => touchLimits(state, index)}
                {...(thumbLabels?.[index] !== undefined
                  ? { getAriaLabel: () => thumbLabels[index] as string }
                  : thumbs === 1 && ariaLabel !== undefined
                    ? { getAriaLabel: () => ariaLabel }
                    : {})}
                className={cn(
                  "block size-(--merino-slider-thumb) cursor-grab rounded-full bg-thumb shadow-(--merino-thumb-shadow)",
                  // The edge is drawn over the thumb: a border of its own would shrink the input inside it,
                  // and a screen reader would find the unnamed thumb along the rim.
                  "after:pointer-events-none after:absolute after:inset-0 after:rounded-full after:border after:border-(--merino-control-edge) after:content-['']",
                  "[transition:scale_var(--merino-spring-toggle),box-shadow_var(--merino-dur-fast)_var(--merino-ease-standard)]",
                  "data-dragging:scale-(--merino-press-scale) data-dragging:cursor-grabbing",
                  "has-focus-visible:shadow-(--merino-focus-ring)",
                  "group-data-disabled/slider:cursor-not-allowed",
                  // The input takes the wider touch area, not a pseudo-element: a screen reader that asks what
                  // stands there would get the unnamed thumb. The thumb itself takes no finger, or the upper of
                  // two close ones would take it from the middle of the other. Base UI sizes the input inline,
                  // hence the "!", and turns the writing mode of a vertical one, hence the physical margins.
                  "pointer-coarse:pointer-events-none pointer-coarse:[&>input]:pointer-events-auto",
                  "[--merino-slider-reach:calc(var(--merino-slider-thumb)/2+--spacing(3))]",
                  "[--merino-slider-down:var(--merino-slider-reach)] [--merino-slider-up:var(--merino-slider-reach)]",
                  vertical
                    ? [
                        "pointer-coarse:[&>input]:top-[calc(50%-var(--merino-slider-up))]!",
                        "pointer-coarse:[&>input]:h-[calc(var(--merino-slider-up)+var(--merino-slider-down))]!",
                        "pointer-coarse:[&>input]:-ml-3! pointer-coarse:[&>input]:w-[calc(100%+--spacing(6))]!",
                      ]
                    : [
                        "pointer-coarse:[&>input]:start-[calc(50%-var(--merino-slider-down))]!",
                        "pointer-coarse:[&>input]:w-[calc(var(--merino-slider-down)+var(--merino-slider-up))]!",
                        "pointer-coarse:[&>input]:-mt-3! pointer-coarse:[&>input]:h-[calc(100%+--spacing(6))]!",
                      ],
                  sliderFingerGuard,
                )}
              />
            ))}
          </BaseSlider.Track>
        </BaseSlider.Control>
      </DirectionProvider>
    </BaseSlider.Root>
  );
}
