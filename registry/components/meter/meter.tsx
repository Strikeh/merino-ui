"use client";

import type { CSSProperties, ReactNode, Ref } from "react";
import { Meter as BaseMeter } from "@base-ui/react/meter";
import { cn, lineDirection, type ControlSize } from "@merino-ui/core";

export type MeterTone = "accent" | "info" | "success" | "warning" | "danger";

export interface MeterSegment {
  /** Name shown in the legend, such as "Files". */
  label: string;
  /** This segment's share, in the same unit as value and max. */
  value: number;
  /** Text shown after the label in the legend, such as "4.8 GB". Defaults to the number. */
  valueText?: string;
  /** Colour of the segment and its legend swatch. Defaults to the next colour in order. */
  tone?: MeterTone;
}

export interface MeterProps extends Omit<
  BaseMeter.Root.Props,
  "className" | "style" | "ref" | "children" | "value"
> {
  /** The level between min and max. With segments it defaults to their sum. */
  value?: number;
  /** Visible name above the bar. Without one, pass aria-label or aria-labelledby. */
  label?: ReactNode;
  /** Text shown beside the label and read by assistive technology, such as "7.2 of 10 GB". */
  valueText?: string;
  /** Shows the formatted value beside the label when there is no valueText. Defaults to false. */
  showValue?: boolean;
  /** Splits the bar into named parts with a legend underneath. */
  segments?: MeterSegment[];
  /** Height of the bar. Defaults to md. */
  size?: ControlSize;
  /** Colour of the bar without segments. Defaults to accent. */
  tone?: MeterTone;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

const sizeClass: Record<ControlSize, string> = {
  sm: "h-1",
  md: "h-2",
  lg: "h-3",
};

// Accent fills with track-on, as Slider does: the contrast sweep holds it at 3:1 on a surface in both
// themes, while the plain accent is made for white labels and falls short on a dark card.
const toneClass: Record<MeterTone, string> = {
  accent: "bg-track-on",
  info: "bg-(--merino-info-mark,var(--merino-info))",
  success: "bg-(--merino-success-mark,var(--merino-success))",
  warning: "bg-(--merino-warning-mark,var(--merino-warning))",
  danger: "bg-(--merino-danger-mark,var(--merino-danger))",
};

/** The order segments take colours in when they name none. */
const segmentTones: MeterTone[] = ["accent", "info", "warning", "success", "danger"];

function toneOf(segment: MeterSegment, index: number): MeterTone {
  return segment.tone ?? segmentTones[index % segmentTones.length] ?? "accent";
}

/** A segment's width as a percentage of the whole range. */
function share(amount: number, min: number, max: number): number {
  if (max <= min) return 0;
  return Math.min(100, Math.max(0, (amount / (max - min)) * 100));
}

/** A level within a known range, such as storage used, with optional named segments. */
export function Meter({
  value,
  min = 0,
  max = 100,
  label,
  valueText,
  showValue = false,
  segments,
  size = "md",
  tone = "accent",
  getAriaValueText,
  className,
  style,
  ref,
  ...props
}: MeterProps) {
  const total = value ?? segments?.reduce((sum, segment) => sum + segment.value, min) ?? min;
  const showsValue = valueText !== undefined || showValue;
  const hasHeader = label !== undefined || showsValue;

  return (
    <BaseMeter.Root
      ref={ref}
      value={total}
      min={min}
      max={max}
      getAriaValueText={getAriaValueText ?? (valueText !== undefined ? () => valueText : undefined)}
      data-slot="meter"
      data-size={size}
      data-tone={tone}
      style={style}
      className={cn("flex w-full flex-col gap-1.5", className)}
      {...props}
    >
      {hasHeader ? (
        <div data-slot="meter-header" className="flex items-baseline justify-between gap-3">
          {label !== undefined ? (
            <BaseMeter.Label
              data-slot="meter-label"
              className="text-(length:--merino-label-size) font-(--merino-label-weight) text-fg font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
            >
              {label}
            </BaseMeter.Label>
          ) : (
            <span />
          )}
          {showsValue ? (
            <BaseMeter.Value
              data-slot="meter-value"
              className="text-ui-sm text-fg-muted tabular-nums"
            >
              {(formatted) => (
                <span dir={lineDirection(valueText ?? formatted)}>{valueText ?? formatted}</span>
              )}
            </BaseMeter.Value>
          ) : null}
        </div>
      ) : null}
      <BaseMeter.Track
        data-slot="meter-track"
        className={cn(
          "relative flex w-full overflow-hidden rounded-round bg-track forced-colors:outline-1 forced-colors:outline-solid forced-colors:outline-[CanvasText]",
          sizeClass[size],
        )}
      >
        {segments ? (
          segments.map((segment, index) => (
            <span
              key={segment.label}
              data-slot="meter-segment"
              data-tone={toneOf(segment, index)}
              style={{ width: `${share(segment.value, min, max)}%` }}
              className={cn(
                "block h-full not-last:me-px forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight]",
                toneClass[toneOf(segment, index)],
              )}
            />
          ))
        ) : (
          <BaseMeter.Indicator
            data-slot="meter-indicator"
            className={cn(
              "block h-full rounded-round forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight]",
              toneClass[tone],
            )}
          />
        )}
      </BaseMeter.Track>
      {segments ? (
        <ul
          data-slot="meter-legend"
          className="flex flex-wrap gap-x-4 gap-y-1 text-ui-sm text-fg-muted"
        >
          {segments.map((segment, index) => (
            <li key={segment.label} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cn("size-2 rounded-full", toneClass[toneOf(segment, index)])}
              />
              <span className="text-fg">{segment.label}</span>
              <span dir={lineDirection(segment.valueText)} className="tabular-nums">
                {segment.valueText ?? segment.value}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </BaseMeter.Root>
  );
}
