"use client";

import { useRef, type PointerEvent, type KeyboardEvent } from "react";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { Slider } from "@base-ui/react/slider";
import { cn } from "@merino-ui/core";
import { STRAIGHTEN } from "./photo-cropper-geometry";

/** Pixels of the tape per degree. */
const PER_DEGREE = 9;
/** A drag this close to level stays level. */
const HOLD = 0.6;

const tidy = (degrees: number) =>
  Math.round(Math.min(STRAIGHTEN, Math.max(-STRAIGHTEN, degrees)) * 10) / 10;

const ticks = Array.from({ length: STRAIGHTEN * 2 + 1 }, (_, index) => {
  const major = index % 5 === 0;
  return { major, d: `M${index * PER_DEGREE} ${major ? "4v12" : "7v9"}` };
});
const tickPath = (major: boolean) =>
  ticks
    .filter((tick) => tick.major === major)
    .map((tick) => tick.d)
    .join("");

export interface PhotoCropperRulerProps {
  value: number;
  disabled: boolean;
  label: string;
  /** The spoken value. */
  text: (degrees: number) => string;
  /** `glide` for a press that goes somewhere else at once. */
  onChange: (degrees: number, glide: boolean) => void;
  onCommit: () => void;
}

/** A tape that slides under a fixed needle. The slider behind it is what assistive technology works. */
export function PhotoCropperRuler({
  value,
  disabled,
  label,
  text,
  onChange,
  onCommit,
}: PhotoCropperRulerProps) {
  const drag = useRef<{ x: number; value: number; far: number } | null>(null);
  const shown = tidy(value);
  const offset = value * PER_DEGREE;

  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drag.current = { x: event.clientX, value, far: 0 };
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const held = drag.current;
    if (!held) return;
    const dx = event.clientX - held.x;
    held.far = Math.max(held.far, Math.abs(dx));
    if (held.far < 3) return;
    const next = held.value - dx / PER_DEGREE;
    onChange(Math.abs(next) < HOLD ? 0 : tidy(next), false);
  };
  const up = (event: PointerEvent<HTMLDivElement>) => {
    const held = drag.current;
    drag.current = null;
    if (!held) return;
    if (held.far < 3) {
      if (event.type !== "pointerup") return;
      const box = event.currentTarget.getBoundingClientRect();
      const next = value + (event.clientX - box.left - box.width / 2) / PER_DEGREE;
      onChange(Math.abs(next) < 0.8 ? 0 : tidy(Math.round(next)), true);
    }
    onCommit();
  };

  const keys = (event: KeyboardEvent) => {
    const step = {
      ArrowRight: 0.5,
      ArrowUp: 0.5,
      ArrowLeft: -0.5,
      ArrowDown: -0.5,
      PageUp: 5,
      PageDown: -5,
      Home: -2 * STRAIGHTEN,
      End: 2 * STRAIGHTEN,
    }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    onChange(tidy(value + step), false);
    onCommit();
  };

  return (
    <div
      data-slot="photo-cropper-ruler"
      data-disabled={disabled ? "" : undefined}
      className="relative h-12 min-w-0 flex-1 rounded-control has-[input:focus-visible]:shadow-(--merino-focus-ring) data-disabled:opacity-60"
    >
      <div
        aria-hidden="true"
        data-slot="photo-cropper-tape"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className={cn(
          "absolute inset-0 touch-pan-y overflow-hidden",
          disabled ? "cursor-not-allowed" : "cursor-grab active:cursor-grabbing",
        )}
      >
        <span className="absolute inset-x-0 top-0 text-center text-ui-sm font-medium text-fg tabular-nums">
          {`${shown > 0 ? "+" : shown < 0 ? "−" : ""}${Math.abs(shown)}°`}
        </span>
        {/* The ends of the tape fade out; the number above and the marks below do not. */}
        <span className="absolute inset-x-0 top-[22px] h-6 [mask-image:linear-gradient(90deg,transparent,currentColor_18%,currentColor_82%,transparent)]">
          <svg
            width={STRAIGHTEN * 2 * PER_DEGREE}
            height="24"
            fill="none"
            className="absolute start-1/2 overflow-visible"
            style={{ transform: `translateX(${-STRAIGHTEN * PER_DEGREE - offset}px)` }}
          >
            <path d={tickPath(false)} className="stroke-fg-muted opacity-60" strokeWidth="1" />
            <path d={tickPath(true)} className="stroke-fg-muted" strokeWidth="1.5" />
          </svg>
        </span>
        <span
          data-slot="photo-cropper-amount"
          className="absolute bottom-0 h-[3px] rounded-full bg-fg forced-colors:bg-[CanvasText]"
          style={{
            left: offset >= 0 ? `calc(50% - ${offset}px)` : "50%",
            width: Math.abs(offset),
          }}
        />
        <span className="absolute start-1/2 top-[21px] -ms-px h-5 w-0.5 rounded-full bg-fg forced-colors:bg-[CanvasText]" />
      </div>
      <DirectionProvider direction="ltr">
        <Slider.Root
          min={-STRAIGHTEN}
          max={STRAIGHTEN}
          step={0.5}
          value={shown}
          disabled={disabled}
          onValueChange={(next) => onChange(tidy(next), false)}
          onValueCommitted={onCommit}
          className="pointer-events-none absolute inset-0 opacity-0"
        >
          <Slider.Control className="size-full">
            <Slider.Track className="size-full">
              <Slider.Thumb
                getAriaLabel={() => label}
                getAriaValueText={(_, degrees) => text(degrees)}
                onKeyDown={keys}
                className="size-full"
              />
            </Slider.Track>
          </Slider.Control>
        </Slider.Root>
      </DirectionProvider>
    </div>
  );
}
