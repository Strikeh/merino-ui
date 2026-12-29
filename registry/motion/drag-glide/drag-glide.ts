"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";

export interface DragGlidePoint {
  x: number;
  y: number;
}

export interface DragGlideBounds {
  minX?: number;
  maxX?: number;
  minY?: number;
  maxY?: number;
}

export type DragGlidePhase = "drag" | "glide" | "rest";

export interface DragGlideOptions {
  /** The directions the content follows the pointer in. */
  axis?: "x" | "y" | "both";
  /** How far the position may rest. Past them a drag resists and a release returns. */
  bounds?: DragGlideBounds;
  /** Turns the point the release would glide to into the point it rests on. */
  snap?: (target: DragGlidePoint, from: DragGlidePoint) => DragGlidePoint;
  /** Called with every new position, which you apply to your content. */
  onMove?: (position: DragGlidePoint, phase: DragGlidePhase) => void;
  /**
   * Takes the release over, with its speed in px per millisecond. The hook then rests where the drag
   * ended and you move the content on from there, telling it where with setPosition.
   */
  onRelease?: (velocity: DragGlidePoint) => void;
  /** Lets a finger drag too. A swipe that sets off up or down stays with the page. */
  touch?: boolean;
}

export interface DragGlide {
  /** Tells the hook where the content stands after you moved it another way. Ignored during a drag or glide. */
  setPosition: (position: DragGlidePoint) => void;
  /** Ends a drag or glide where it is, without another onMove call. */
  stop: () => void;
}

/** Pixels the pointer travels before a press becomes a drag, so a press can still be a click. */
const START = 6;
/** The release speed is read over this many of the last milliseconds. */
const WINDOW = 80;
/** A release glides as far as its speed would carry it in this many milliseconds. */
const PROJECTION = 160;
/** The share of the pointer's travel that shows past a bound. */
const RESISTANCE = 0.35;

// Text is selected by dragging in these, so a drag there is not ours.
const TYPING = "input, textarea, select, [contenteditable]:not([contenteditable='false'])";

const clamp = (value: number, min = -Infinity, max = Infinity) =>
  Math.min(max, Math.max(min, value));

const resist = (value: number, min = -Infinity, max = Infinity) =>
  value < min
    ? min + (value - min) * RESISTANCE
    : value > max
      ? max + (value - max) * RESISTANCE
      : value;

const within = (point: DragGlidePoint, bounds: DragGlideBounds = {}): DragGlidePoint => ({
  x: clamp(point.x, bounds.minX, bounds.maxX),
  y: clamp(point.y, bounds.minY, bounds.maxY),
});

/** The recipe's stylesheet puts the glide token's time here, and 0 when motion is reduced. */
function glideTime(element: HTMLElement): number {
  const value = getComputedStyle(element).transitionDuration.split(",")[0]?.trim() ?? "";
  const number = Number.parseFloat(value);
  if (!Number.isFinite(number)) return 0;
  return value.endsWith("ms") ? number : number * 1000;
}

/**
 * Lets a mouse or pen drag the content of `ref` and glide to rest. The hook only computes positions, in
 * the direction the pointer moved; `onMove` applies them. Touch is left to native scrolling unless
 * `touch` is set.
 */
export function useDragGlide(
  ref: RefObject<HTMLElement | null>,
  { axis = "x", bounds, snap, onMove, onRelease, touch = false }: DragGlideOptions = {},
): DragGlide {
  const latest = useRef({ axis, bounds, snap, onMove, onRelease, touch });
  useEffect(() => {
    latest.current = { axis, bounds, snap, onMove, onRelease, touch };
  });
  const position = useRef<DragGlidePoint>({ x: 0, y: 0 });
  const moving = useRef(false);
  const halt = useRef<() => void>(() => {});

  const setPosition = useCallback((next: DragGlidePoint) => {
    if (!moving.current) position.current = next;
  }, []);
  const stop = useCallback(() => halt.current(), []);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    element.setAttribute("data-merino-glide", "");
    let frame = 0;
    let press: {
      id: number;
      x: number;
      y: number;
      from: DragGlidePoint;
      dragging: boolean;
      /** The press caught a glide, so it must be finished even if no drag follows. */
      caught: boolean;
      samples: Array<DragGlidePoint & { time: number }>;
    } | null = null;

    const move = (next: DragGlidePoint, phase: DragGlidePhase) => {
      position.current = next;
      if (phase === "rest") {
        moving.current = false;
        element.removeAttribute("data-merino-gliding");
      }
      latest.current.onMove?.(next, phase);
    };

    const glide = (velocity: DragGlidePoint) => {
      const { bounds: limits, snap: rest } = latest.current;
      const from = position.current;
      const projected = within(
        { x: from.x + velocity.x * PROJECTION, y: from.y + velocity.y * PROJECTION },
        limits,
      );
      const to = within(rest ? rest(projected, press?.from ?? from) : projected, limits);
      const distance = Math.hypot(to.x - from.x, to.y - from.y);
      const time = glideTime(element);
      if (time === 0 || distance < 0.5) return move(to, "rest");
      const speed = Math.hypot(velocity.x, velocity.y);
      // Three times distance over speed starts a cubic ease-out at the release speed, so there is no jerk.
      const duration = clamp(speed ? (3 * distance) / speed : time * 2, time, time * 2.5);
      let start: number | undefined;
      const step = (now: number) => {
        start ??= now;
        const t = clamp((now - start) / duration, 0, 1);
        // Never decreasing and never above 1, so the content cannot pass where it rests.
        const eased = 1 - (1 - t) ** 3;
        if (t === 1) return move(to, "rest");
        move({ x: from.x + (to.x - from.x) * eased, y: from.y + (to.y - from.y) * eased }, "glide");
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    const unlisten = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };

    const onPointerDown = (event: PointerEvent) => {
      if ((event.pointerType === "touch" && !latest.current.touch) || event.button !== 0) return;
      if (event.target instanceof Element && event.target.closest(TYPING)) return;
      const caught = moving.current;
      cancelAnimationFrame(frame);
      press = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        from: position.current,
        dragging: false,
        caught,
        samples: [],
      };
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("pointercancel", onPointerUp);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!press || event.pointerId !== press.id) return;
      const { axis: along, bounds: limits = {} } = latest.current;
      const dx = along === "y" ? 0 : event.clientX - press.x;
      const dy = along === "x" ? 0 : event.clientY - press.y;
      if (!press.dragging) {
        if (Math.hypot(dx, dy) < START) return;
        // The browser takes such a swipe for scrolling a few pixels later; do not move under it.
        const upright = Math.abs(event.clientY - press.y) > Math.abs(event.clientX - press.x);
        if (event.pointerType === "touch" && upright) {
          unlisten();
          press = null;
          return;
        }
        press.dragging = true;
        moving.current = true;
        element.setAttribute("data-merino-gliding", "");
        element.setPointerCapture?.(press.id);
      }
      press.samples.push({ x: event.clientX, y: event.clientY, time: event.timeStamp });
      while (press.samples.length > 2 && event.timeStamp - press.samples[0]!.time > WINDOW)
        press.samples.shift();
      move(
        {
          x: along === "y" ? press.from.x : resist(press.from.x + dx, limits.minX, limits.maxX),
          y: along === "x" ? press.from.y : resist(press.from.y + dy, limits.minY, limits.maxY),
        },
        "drag",
      );
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!press || event.pointerId !== press.id) return;
      unlisten();
      const { dragging, caught, samples } = press;
      if (dragging) swallowClick();
      if (dragging || caught) {
        const { axis: along } = latest.current;
        const first = samples[0];
        const last = samples[samples.length - 1];
        const span = first && last ? last.time - first.time : 0;
        // A pointer held still before release, or a cancelled one, throws nothing.
        const thrown =
          event.type === "pointerup" && span > 0 && event.timeStamp - last!.time < WINDOW;
        const velocity = {
          x: thrown && along !== "y" ? (last!.x - first!.x) / span : 0,
          y: thrown && along !== "x" ? (last!.y - first!.y) / span : 0,
        };
        const { onRelease: taken } = latest.current;
        if (taken) {
          move(position.current, "rest");
          taken(velocity);
        } else glide(velocity);
      }
      press = null;
    };

    // The click that follows a drag would press whatever the drag started on, such as a link.
    const swallow = (event: MouseEvent) => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    let timer = 0;
    const swallowClick = () => {
      window.addEventListener("click", swallow, { capture: true, once: true });
      // A release outside the element brings no click; the listener must not eat a later one.
      timer = window.setTimeout(() => window.removeEventListener("click", swallow, true));
    };

    // The browser's own drag of a link or picture would take the pointer away.
    const onDragStart = (event: Event) => event.preventDefault();

    halt.current = () => {
      cancelAnimationFrame(frame);
      unlisten();
      press = null;
      moving.current = false;
      element.removeAttribute("data-merino-gliding");
    };

    element.addEventListener("pointerdown", onPointerDown);
    element.addEventListener("dragstart", onDragStart);
    return () => {
      halt.current();
      window.clearTimeout(timer);
      window.removeEventListener("click", swallow, true);
      element.removeEventListener("pointerdown", onPointerDown);
      element.removeEventListener("dragstart", onDragStart);
      element.removeAttribute("data-merino-glide");
    };
  }, [ref]);

  return { setPosition, stop };
}
