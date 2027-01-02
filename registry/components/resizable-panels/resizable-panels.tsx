"use client";

import type { CSSProperties, ReactElement, ReactNode, Ref } from "react";
import { Children, createContext, isValidElement, useContext, useState } from "react";
import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider";
import { mergeProps } from "@base-ui/react/merge-props";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { useRender } from "@base-ui/react/use-render";
import { cn, findableSliderInput, useElementDirection } from "@merino-ui/core";

export type ResizableOrientation = "horizontal" | "vertical";

interface PanelSlot {
  index: number;
  size: number;
}

const PanelSlotContext = createContext<PanelSlot>({ index: 0, size: 100 });

const round = (value: number) => Math.round(value * 100) / 100;

function equalSizes(count: number): number[] {
  return Array.from({ length: count }, () => round(100 / count));
}

const defaultHandleLabel = (before: string | undefined, after: string | undefined): string =>
  before !== undefined && after !== undefined ? `Resize ${before} and ${after}` : "Resize panels";

export interface ResizablePanelsProps extends Omit<
  useRender.ComponentProps<"div">,
  "className" | "style" | "ref" | "children"
> {
  /** Which way the panels sit: side by side (`horizontal`) or stacked (`vertical`). */
  orientation?: ResizableOrientation;
  /** Controlled sizes in percent, one per panel, adding up to 100. Pair with onSizesChange. */
  sizes?: readonly number[];
  /** Sizes in percent when uncontrolled. Defaults to equal sizes. */
  defaultSizes?: readonly number[];
  /** Called on every step of a drag or key press with the new sizes. */
  onSizesChange?: (sizes: number[]) => void;
  /** Called once when a drag or key press ends. Use it to save the sizes. */
  onSizesCommit?: (sizes: number[]) => void;
  /** Percent moved by an arrow key. Defaults to 1; Page Up and Page Down move ten times as much. */
  step?: number;
  /** Names each handle by the labels of the panels beside it, for another language. */
  handleLabel?: (before: string | undefined, after: string | undefined) => string;
  /** ResizablePanel elements. A handle appears between each pair. */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/** A panel's own range is bounded by its neighbours' handles and by each panel's minimum. */
function moveBoundary(
  sizes: readonly number[],
  mins: readonly number[],
  handle: number,
  wanted: number,
): number[] {
  const before = sizes.slice(0, handle).reduce((sum, size) => sum + size, 0);
  const after = sizes.slice(0, handle + 2).reduce((sum, size) => sum + size, 0);
  const lowest = before + (mins[handle] ?? 0);
  const highest = after - (mins[handle + 1] ?? 0);
  const boundary = Math.min(Math.max(wanted, lowest), highest);
  const next = [...sizes];
  next[handle] = round(boundary - before);
  next[handle + 1] = round(after - boundary);
  return next;
}

export function ResizablePanels({
  orientation = "horizontal",
  sizes: sizesProp,
  defaultSizes,
  onSizesChange,
  onSizesCommit,
  step = 1,
  handleLabel = defaultHandleLabel,
  children,
  className,
  style,
  render,
  ref,
  ...props
}: ResizablePanelsProps) {
  const panels = Children.toArray(children).filter(
    (child): child is ReactElement<ResizablePanelProps> => isValidElement(child),
  );
  const count = panels.length;
  const [inner, setInner] = useState<readonly number[]>(() =>
    defaultSizes?.length === count ? defaultSizes : equalSizes(count),
  );
  const given = sizesProp ?? inner;
  const sizes = given.length === count ? given : equalSizes(count);
  const mins = panels.map((panel) => panel.props.minSize ?? 10);
  const vertical = orientation === "vertical";
  const inherited = useDirection();
  const [direction, directionRef] = useElementDirection(inherited);

  const change = (handle: number, wanted: number) => {
    const next = moveBoundary(sizes, mins, handle, wanted);
    if (sizesProp === undefined) setInner(next);
    onSizesChange?.(next);
    return next;
  };

  const handles = panels.slice(0, -1).map((panel, handle) => {
    const boundary = sizes.slice(0, handle + 1).reduce((sum, size) => sum + size, 0);
    const next = panels[handle + 1];
    return (
      <ResizableHandle
        key={`handle-${handle}`}
        label={handleLabel(panel.props.label, next?.props.label)}
        orientation={orientation}
        boundary={round(boundary)}
        step={step}
        onChange={(wanted) => change(handle, wanted)}
        onCommit={(wanted) => onSizesCommit?.(moveBoundary(sizes, mins, handle, wanted))}
      />
    );
  });

  const hooks = {
    "data-slot": "resizable-panels",
    "data-orientation": orientation,
  } as Record<`data-${string}`, string>;
  return useRender({
    defaultTagName: "div",
    render,
    ref: [ref ?? null, directionRef],
    props: mergeProps<"div">(
      {
        ...hooks,
        style,
        className: cn("relative flex size-full min-h-0 min-w-0", vertical && "flex-col", className),
        children: [
          ...panels.map((panel, index) => (
            <PanelSlotContext.Provider
              key={panel.key ?? index}
              value={{ index, size: sizes[index] ?? 0 }}
            >
              {panel}
            </PanelSlotContext.Provider>
          )),
          // Stacked panels look the same on a right-to-left page, but Base UI would swap a handle's Left and
          // Right keys there, so those keep the direction the app gave Base UI.
          <DirectionProvider key="handles" direction={vertical ? inherited : direction}>
            {handles}
          </DirectionProvider>,
        ],
      },
      props,
    ),
  });
}

export interface ResizablePanelProps extends Omit<
  useRender.ComponentProps<"div">,
  "className" | "style" | "ref"
> {
  /** Smallest size in percent the panel can be dragged to. Defaults to 10. */
  minSize?: number;
  /** Names the panel in its handle's label: "Resize Files and Editor". */
  label?: string;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export function ResizablePanel({
  minSize: _minSize,
  label,
  className,
  style,
  render,
  ref,
  ...props
}: ResizablePanelProps) {
  const { index, size } = useContext(PanelSlotContext);
  const hooks = { "data-slot": "resizable-panel", "data-index": String(index) } as Record<
    `data-${string}`,
    string
  >;
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        ...hooks,
        role: "group",
        "aria-label": label,
        style: { flex: `0 0 ${size}%`, ...style },
        className: cn(
          "min-h-0 min-w-0 overflow-auto bg-surface text-fg",
          // Changes nothing on screen. Chromium gives a finger that lands on something no tap acts on to the
          // nearest control within about 16 px, here the handle's slider, and an :active style makes the
          // panel something a tap acts on. Without it a swipe beside a handle moves the handle.
          "pointer-coarse:active:[--resizable-panel-pressed:1]",
          index > 0 &&
            "border-hairline [[data-orientation=horizontal]>&]:border-s [[data-orientation=vertical]>&]:border-t",
          className,
        ),
      },
      props,
    ),
  });
}

interface ResizableHandleProps {
  label: string;
  orientation: ResizableOrientation;
  boundary: number;
  step: number;
  onChange: (boundary: number) => void;
  onCommit: (boundary: number) => void;
}

/**
 * The handle is a Base UI Slider laid over the whole group, so its track maps a drag to a percent.
 * A vertical slider counts from the bottom, so the value is flipped to count from the top and the
 * Up arrow moves the handle up.
 */
function ResizableHandle({
  label,
  orientation,
  boundary,
  step,
  onChange,
  onCommit,
}: ResizableHandleProps) {
  const vertical = orientation === "vertical";
  const toValue = (percent: number) => (vertical ? 100 - percent : percent);
  const fromValue = (value: number | readonly number[]) =>
    toValue(typeof value === "number" ? value : (value[0] ?? 0));
  return (
    <BaseSlider.Root
      data-slot="resizable-handle"
      orientation={orientation}
      min={0}
      max={100}
      step={step}
      largeStep={step * 10}
      thumbAlignment="center"
      value={toValue(boundary)}
      onValueChange={(value) => onChange(fromValue(value))}
      onValueCommitted={(value) => onCommit(fromValue(value))}
      className="pointer-events-none absolute inset-0 touch-none select-none"
    >
      <BaseSlider.Control data-slot="resizable-handle-control" className="size-full">
        <BaseSlider.Track data-slot="resizable-handle-track" className="relative size-full">
          <BaseSlider.Thumb
            data-slot="resizable-handle-thumb"
            inputRef={findableSliderInput}
            getAriaLabel={() => label}
            getAriaValueText={(formatted) => `${formatted}% for the first panel`}
            className={cn(
              "group pointer-events-auto flex items-center justify-center outline-none",
              vertical ? "h-3 w-full cursor-row-resize" : "h-full w-3 cursor-col-resize",
              // The input takes the wider touch area, not a pseudo-element: a screen reader that asks what
              // stands there would get the unnamed thumb. Base UI sizes the input inline, hence the "!".
              "pointer-coarse:[&>input]:-m-2! pointer-coarse:[&>input]:size-[calc(100%+--spacing(4))]!",
            )}
          >
            <span
              aria-hidden="true"
              data-slot="resizable-handle-line"
              className={cn(
                "rounded-full bg-transparent transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
                "group-hover:bg-track-on group-data-dragging:bg-track-on group-has-focus-visible:bg-ring",
                vertical ? "h-0.5 w-full" : "h-full w-0.5",
              )}
            />
          </BaseSlider.Thumb>
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}
