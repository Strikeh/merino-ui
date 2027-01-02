"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type Ref,
} from "react";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { mergeProps } from "@base-ui/react/merge-props";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { useRender } from "@base-ui/react/use-render";
import { cn, lineDirection, tokenMs, useIsomorphicLayoutEffect } from "@merino-ui/core";
import { Button } from "../button/button";
import { IconButton, type IconButtonProps } from "../icon-button/icon-button";
import { Slider } from "../slider/slider";
import {
  framingOf,
  fresh,
  held,
  levelEyes,
  mostZoom,
  sameCrop,
  toPhoto,
  toScreen,
  wrapTurn,
  zoomOf,
  type Framing,
  type Photo,
  type PhotoCrop,
  type CropPoint,
} from "./photo-cropper-geometry";
import { useGlide, type View } from "./photo-cropper-glide";
import { photoAddress, unreadable, type PhotoSource } from "./photo-cropper-image";
import { photoCropperLabels, type PhotoCropperLabels } from "./photo-cropper-labels";
import { PhotoCropperRuler } from "./photo-cropper-ruler";

export type { PhotoCrop } from "./photo-cropper-geometry";
export { cropPhoto, type CropPhotoOptions, type PhotoSource } from "./photo-cropper-image";
export { photoCropperLabels, type PhotoCropperLabels } from "./photo-cropper-labels";

export type PhotoCropperShape = "circle" | "square";
export type PhotoCropperSurround = "fade" | "dark";

export interface PhotoCropperProps extends Omit<
  ComponentProps<"div">,
  "onError" | "ref" | "className" | "style" | "children" | "defaultValue"
> {
  /** The photo: a file a person chose, a Blob or an address. */
  src: PhotoSource;
  shape?: PhotoCropperShape;
  /** The frame's width for one of height. */
  aspect?: number;
  surround?: PhotoCropperSurround;
  crop?: PhotoCrop;
  defaultCrop?: PhotoCrop;
  onCropChange?: (crop: PhotoCrop) => void;
  onCropCommit?: (crop: PhotoCrop) => void;
  /** The closest zoom, 1 being the whole frame. Without it, zoom stops at 256 px of the photo. */
  maxZoom?: number;
  eyes?: boolean;
  straighten?: boolean;
  disabled?: boolean;
  onError?: (error: Error) => void;
  labels?: Partial<PhotoCropperLabels>;
  render?: useRender.RenderProp;
  /** Where the buttons' tooltips mount. */
  container?: IconButtonProps["container"];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/** How far the photo follows a drag past its edge. Drag and glide uses the same resistance. */
const RESISTANCE = 0.35;
/** The frame's longer side at most, and the room around it on the stage. */
const FRAME = 268;
const ROOM = 28;
/** A step of the arrow keys, as a share of the frame's width; Shift takes five. */
const STEP = 0.02;
const ZOOM_STEP = 1.15;

interface Eyes {
  keys: boolean;
  at: CropPoint[];
  tooClose: boolean;
}

interface Drag {
  x: number;
  y: number;
  from: View;
  far: number;
}

interface Pinch {
  ids: [number, number];
  apart: number;
  zoom: number;
  middle: CropPoint;
}

const glyph = (path: string) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-4 shrink-0"
  >
    <path d={path} />
  </svg>
);

const roundButton = "pointer-coarse:size-(--merino-hit-min)";
const dot =
  "absolute top-0 left-0 rounded-full border-2 border-(--merino-neutral-0) shadow-[0_0_0_1px_var(--merino-photo-chip)]";
const fading =
  "transition-opacity duration-(--merino-dur-slow) delay-(--merino-dur-slow) motion-reduce:transition-none in-data-[motion=reduced]:transition-none";

const cropOf = (crop: PhotoCrop): PhotoCrop => ({ ...crop, turn: wrapTurn(crop.turn) });

/** The view that shows the whole turned photo, to find the eyes on. */
function wholeView(photo: Photo, stage: Photo, turn: number): View {
  const c = Math.abs(Math.cos((turn * Math.PI) / 180));
  const s = Math.abs(Math.sin((turn * Math.PI) / 180));
  return {
    x: photo.width / 2,
    y: photo.height / 2,
    s: Math.min(
      stage.width / (photo.width * c + photo.height * s),
      stage.height / (photo.width * s + photo.height * c),
    ),
    t: turn,
  };
}

/** Frames a profile photo: move, zoom, turn and straighten it inside a round or square frame. */
export function PhotoCropper({
  src,
  shape = "circle",
  aspect = 1,
  surround = "fade",
  crop,
  defaultCrop,
  onCropChange,
  onCropCommit,
  maxZoom,
  eyes = true,
  straighten = true,
  disabled = false,
  onError,
  labels: words,
  container,
  className,
  style,
  render,
  ref,
  ...props
}: PhotoCropperProps) {
  const labels = { ...photoCropperLabels, ...words };
  const stageRef = useRef<HTMLDivElement>(null);
  const acrossRef = useRef<HTMLInputElement>(null);

  const [loaded, setLoaded] = useState<{ source: PhotoSource; url: string; photo?: Photo }>();
  const [want, setWant] = useState<Framing>();
  const [stage, setStage] = useState<Photo>({ width: 408, height: 312 });
  const [pull, setPull] = useState<CropPoint>({ x: 0, y: 0 });
  const [finding, setFinding] = useState<Eyes>();
  const [look, setLook] = useState<View>();
  const [marks, setMarks] = useState<{ at: CropPoint[]; going: boolean }>();
  const [grid, setGrid] = useState<{ fine: boolean; on: boolean }>({ fine: false, on: false });
  const [said, setSaid] = useState("");

  const current = loaded?.source === src ? loaded : undefined;
  const photo = current?.photo;
  const failed = current !== undefined && photo === undefined;
  const ready = photo !== undefined && want !== undefined;
  const off = disabled || !ready;

  // A crop from the caller wins, unless it is the one this framing gives: then the framing is kept,
  // with the zoom and place the person asked for behind it.
  const framing =
    ready && crop && !sameCrop(cropOf(held(photo, aspect, want)), crop)
      ? framingOf(photo, aspect, crop)
      : want;
  const drawn = photo && framing ? held(photo, aspect, framing) : undefined;
  const frameWidth = Math.max(
    0,
    Math.min(stage.width - ROOM, (stage.height - ROOM) * aspect, FRAME * Math.max(1, aspect)),
  );
  const zoomTop = photo ? mostZoom(photo, aspect, maxZoom) : 1;
  const zoom = photo && framing && drawn ? zoomOf(photo, aspect, framing.quarter, drawn) : 1;

  const target: View =
    look && finding
      ? look
      : drawn
        ? {
            x: drawn.x + pull.x,
            y: drawn.y + pull.y,
            s: frameWidth / drawn.width,
            t: drawn.turn,
          }
        : { x: 0, y: 0, s: 1, t: 0 };
  const { shown, glide, stop } = useGlide(target, stageRef);

  // Handlers read the latest framing from here: several events can arrive before the next render.
  const latest = useRef(framing);
  const view = useRef(target);
  const lastGiven = useRef<PhotoCrop>(undefined);
  const callbacks = useRef({ onCropChange, onCropCommit, onError });
  useIsomorphicLayoutEffect(() => {
    latest.current = framing;
    view.current = shown;
    callbacks.current = { onCropChange, onCropCommit, onError };
  });

  // A new photo leaves the eye finding of the old one; set while drawing, so no frame shows both.
  const [foundFor, setFoundFor] = useState(src);
  if (foundFor !== src) {
    setFoundFor(src);
    setFinding(undefined);
    setLook(undefined);
    setMarks(undefined);
  }

  const first = useRef(true);
  const start = useRef({ crop, defaultCrop, aspect });
  useEffect(() => {
    const address = photoAddress(src);
    const image = new Image();
    let gone = false;
    image.onload = () => {
      if (gone) return;
      const size = { width: image.naturalWidth, height: image.naturalHeight };
      const from = start.current;
      // defaultCrop belongs to the first photo; a new one starts whole.
      const saved = first.current ? (from.crop ?? from.defaultCrop) : undefined;
      first.current = false;
      const next = saved ? framingOf(size, from.aspect, saved) : fresh(size);
      setWant(next);
      setLoaded({ source: src, url: address.url, photo: size });
      lastGiven.current = cropOf(held(size, from.aspect, next));
      if (!from.crop) callbacks.current.onCropChange?.(lastGiven.current);
    };
    image.onerror = () => {
      if (gone) return;
      setLoaded({ source: src, url: address.url });
      callbacks.current.onError?.(unreadable());
    };
    image.src = address.url;
    return () => {
      gone = true;
      address.release();
    };
  }, [src]);

  useIsomorphicLayoutEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = element;
      if (width && height) setStage({ width, height });
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const sayLater = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pause = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(
    () => () => {
      clearTimeout(sayLater.current);
      clearTimeout(pause.current);
    },
    [],
  );
  /** Read out once a run of changes has come to rest. */
  const say = (words: string) => {
    clearTimeout(sayLater.current);
    sayLater.current = setTimeout(() => setSaid(words), 250);
  };

  const give = (next: Framing) => {
    const made = cropOf(held(photo!, aspect, next));
    if (!lastGiven.current || !sameCrop(lastGiven.current, made))
      callbacks.current.onCropChange?.(made);
    lastGiven.current = made;
  };
  const change = (next: Framing) => {
    latest.current = next;
    setWant(next);
    setMarks(undefined);
    give(next);
  };
  const commit = () => {
    if (photo && latest.current)
      callbacks.current.onCropCommit?.(cropOf(held(photo, aspect, latest.current)));
  };

  /** The framing with its place moved to where it is drawn. */
  const settled = (next: Framing): Framing => {
    const at = held(photo!, aspect, next);
    return { ...next, x: at.x, y: at.y };
  };
  /** Moves the photo by shares of the frame's width, the way the screen shows it. */
  const moveBy = (right: number, down: number) => {
    const at = held(photo!, aspect, latest.current!);
    const by = toPhoto(right * at.width, down * at.width, at.turn);
    change(settled({ ...latest.current!, x: at.x - by.x, y: at.y - by.y }));
  };
  /** Zooms about a point, given in pixels from the middle of the stage. */
  const zoomTo = (next: number, about: CropPoint = { x: 0, y: 0 }) => {
    const from = latest.current!;
    const before = held(photo!, aspect, from);
    const step = toPhoto(about.x, about.y, before.turn);
    const under = {
      x: before.x + (step.x * before.width) / frameWidth,
      y: before.y + (step.y * before.width) / frameWidth,
    };
    const to = { ...from, zoom: Math.min(zoomTop, Math.max(1, next)) };
    const after = held(photo!, aspect, to);
    change(
      settled({
        ...to,
        x: under.x - (step.x * after.width) / frameWidth,
        y: under.y - (step.y * after.width) / frameWidth,
      }),
    );
  };
  const drawnZoom = () => {
    const at = held(photo!, aspect, latest.current!);
    return zoomOf(photo!, aspect, latest.current!.quarter, at);
  };

  const leaveEyes = (animate = true) => {
    clearTimeout(pause.current);
    if (!finding) return;
    if (animate) glide("--merino-spring-layout");
    setFinding(undefined);
    setLook(undefined);
    setMarks(undefined);
  };
  const nudge = (way: 1 | -1) => {
    leaveEyes(false);
    glide("--merino-spring-layout");
    zoomTo(drawnZoom() * ZOOM_STEP ** way);
    say(labels.zoomed(Math.round(drawnZoom() * 100)));
    commit();
  };
  const turn = (way: 1 | -1) => {
    leaveEyes(false);
    glide("--merino-spring-layout");
    change(settled({ ...latest.current!, quarter: latest.current!.quarter + way }));
    say(way > 0 ? labels.turnedRight : labels.turnedLeft);
    commit();
  };
  const undo = () => {
    leaveEyes(false);
    glide("--merino-spring-layout");
    // Back to upright by the shortest way, not by unwinding every quarter turned.
    change({ ...fresh(photo!), quarter: Math.round(view.current.t / 360) * 4 });
    say(labels.undone);
    commit();
  };

  const startEyes = (keys: boolean) => {
    const next = settled(latest.current!);
    change(next);
    const at = held(photo!, aspect, next);
    const near = zoomOf(photo!, aspect, next.quarter, at) >= 1.35;
    glide("--merino-spring-layout");
    setLook(
      near
        ? { x: at.x, y: at.y, s: frameWidth / at.width, t: at.turn }
        : wholeView(photo!, stage, at.turn),
    );
    setFinding({ keys, at: [], tooClose: false });
    setGrid((now) => ({ ...now, on: false }));
    say(keys ? labels.firstEyeKeys : labels.firstEye);
    if (keys) acrossRef.current?.focus({ preventScroll: true });
    else stageRef.current?.focus({ preventScroll: true });
  };

  const pin = (point: CropPoint) => {
    const searching = finding;
    if (!searching || !look || !photo || searching.at.length > 1) return;
    if (point.x < 0 || point.y < 0 || point.x > photo.width || point.y > photo.height) return;
    const [one] = searching.at;
    if (!one) {
      setFinding({ ...searching, at: [point], tooClose: false });
      setMarks({ at: [point], going: false });
      say(searching.keys ? labels.secondEyeKeys : labels.secondEye);
      return;
    }
    if (Math.hypot(point.x - one.x, point.y - one.y) * look.s < 9) {
      setFinding({ ...searching, tooClose: true });
      say(labels.tooClose);
      return;
    }
    const next = levelEyes(photo, aspect, zoomTop, look.t, one, point);
    // The nearest way round from where the photo lies now.
    next.quarter += Math.round((look.t - next.quarter * 90 - next.straighten) / 360) * 4;
    setFinding({ ...searching, at: [one, point], tooClose: false });
    setMarks({ at: [one, point], going: false });
    const by = Math.round(Math.abs(next.quarter * 90 + next.straighten - look.t));
    const element = stageRef.current!;
    const reduced =
      element.closest("[data-motion]")?.getAttribute("data-motion") === "reduced" ||
      (typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    // The line between the eyes is seen for a moment before the photo settles.
    pause.current = setTimeout(
      () => {
        glide("--merino-dur-slow", 2);
        setFinding(undefined);
        setLook(undefined);
        change(next);
        setMarks({ at: [one, point], going: true });
        say(labels.levelled(by));
        commit();
      },
      reduced ? 0 : tokenMs(element, "--merino-dur-slow"),
    );
  };

  // ---- hands on the photo
  const pointers = useRef(new Map<number, CropPoint>());
  const drag = useRef<Drag>(undefined);
  const pinch = useRef<Pinch>(undefined);
  const tap = useRef<{ at: CropPoint; time: number }>(undefined);

  const placeOf = (event: { clientX: number; clientY: number }): CropPoint => {
    const element = stageRef.current!;
    const box = element.getBoundingClientRect();
    return {
      x: event.clientX - box.left - element.clientLeft,
      y: event.clientY - box.top - element.clientTop,
    };
  };
  const fromMiddle = (at: CropPoint) => ({ x: at.x - stage.width / 2, y: at.y - stage.height / 2 });
  const photoPoint = (at: CropPoint, seen: View): CropPoint => {
    const step = toPhoto(fromMiddle(at).x, fromMiddle(at).y, seen.t);
    return { x: seen.x + step.x / seen.s, y: seen.y + step.y / seen.s };
  };

  const letGo = () => {
    pointers.current.clear();
    drag.current = undefined;
    pinch.current = undefined;
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (off || event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    event.currentTarget.focus({ preventScroll: true });
    const at = placeOf(event);
    pointers.current.set(event.pointerId, at);
    stop();
    const [one, two] = [...pointers.current.keys()];
    if (two === undefined) {
      drag.current = { ...at, from: view.current, far: 0 };
      return;
    }
    const [a, b] = [pointers.current.get(one!)!, pointers.current.get(two)!];
    drag.current = undefined;
    pinch.current = {
      ids: [one!, two],
      apart: Math.hypot(a.x - b.x, a.y - b.y) || 1,
      zoom: finding ? view.current.s : drawnZoom(),
      middle: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId) || off) return;
    const at = placeOf(event);
    pointers.current.set(event.pointerId, at);
    const two = pinch.current;
    if (two) {
      const [a, b] = [pointers.current.get(two.ids[0]), pointers.current.get(two.ids[1])];
      if (!a || !b) return;
      const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      // Two fingers move and zoom. They never turn the photo, which a hand would do by accident.
      const by = Math.hypot(a.x - b.x, a.y - b.y) / two.apart;
      if (finding) {
        const under = photoPoint(two.middle, view.current);
        const s = Math.min(
          (frameWidth / photo.width) * zoomTop * 2,
          Math.max(two.zoom * 0.6, two.zoom * by),
        );
        const step = toPhoto(fromMiddle(middle).x, fromMiddle(middle).y, view.current.t);
        const next = { x: under.x - step.x / s, y: under.y - step.y / s, s, t: view.current.t };
        view.current = next;
        setLook(next);
      } else {
        moveBy((middle.x - two.middle.x) / frameWidth, (middle.y - two.middle.y) / frameWidth);
        zoomTo(two.zoom * by, fromMiddle(middle));
      }
      two.middle = middle;
      return;
    }
    const grip = drag.current;
    if (!grip) return;
    const [dx, dy] = [at.x - grip.x, at.y - grip.y];
    grip.far = Math.max(grip.far, Math.hypot(dx, dy));
    if (grip.far < 4) return;
    const { from } = grip;
    const step = toPhoto(dx, dy, from.t);
    const x = from.x - step.x / from.s;
    const y = from.y - step.y / from.s;
    if (finding) {
      setLook({
        ...from,
        x: Math.min(photo.width, Math.max(0, x)),
        y: Math.min(photo.height, Math.max(0, y)),
      });
      return;
    }
    setGrid({ fine: false, on: true });
    const next = { ...latest.current!, x, y };
    const inside = held(photo, aspect, next);
    setPull({ x: (x - inside.x) * RESISTANCE, y: (y - inside.y) * RESISTANCE });
    change(next);
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    const at = placeOf(event);
    pointers.current.delete(event.pointerId);
    if (off) return letGo();
    const [left] = pointers.current.keys();
    if (left !== undefined) {
      // The finger that stays goes on moving the photo, and does not count as a press.
      pinch.current = undefined;
      drag.current = { ...pointers.current.get(left)!, from: view.current, far: 99 };
      return;
    }
    const grip = drag.current;
    const pinched = pinch.current !== undefined;
    letGo();
    setGrid((now) => ({ ...now, on: false }));
    const pressed = !pinched && grip !== undefined && grip.far < 4;
    if (finding) {
      if (pressed && event.type === "pointerup") pin(photoPoint(at, view.current));
      return;
    }
    if (pressed) {
      const last = tap.current;
      tap.current = { at, time: event.timeStamp };
      if (
        event.type !== "pointerup" ||
        !last ||
        event.timeStamp - last.time > 320 ||
        Math.hypot(last.at.x - at.x, last.at.y - at.y) > 24
      )
        return;
      tap.current = undefined;
      const point = photoPoint(at, view.current);
      glide("--merino-spring-layout");
      change(settled({ ...latest.current!, ...point }));
      say(labels.toMiddle);
      commit();
      return;
    }
    glide("--merino-spring-layout");
    setPull({ x: 0, y: 0 });
    change(settled(latest.current!));
    commit();
  };

  // ---- the wheel, which React can only hear without stopping the page's scroll
  const wheel = useRef<(event: WheelEvent) => void>(undefined);
  useIsomorphicLayoutEffect(() => {
    wheel.current = (event) => {
      const element = stageRef.current!;
      if (off || finding) return;
      // In a dialog the wheel zooms at once; on a page only once the photo was pressed, so it scrolls past.
      const wanted =
        event.ctrlKey ||
        event.metaKey ||
        element.closest('[role="dialog"], dialog') !== null ||
        element.contains(document.activeElement);
      if (!wanted) return;
      event.preventDefault();
      const by = Math.max(-60, Math.min(60, event.deltaY * (event.deltaMode ? 20 : 1)));
      // A trackpad's pinch comes as a wheel with Ctrl and small steps.
      zoomTo(
        drawnZoom() * Math.exp(-by * (event.ctrlKey ? 0.012 : 0.004)),
        fromMiddle(placeOf(event)),
      );
      say(labels.zoomed(Math.round(drawnZoom() * 100)));
      commit();
    };
  });
  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    const listen = (event: WheelEvent) => wheel.current?.(event);
    element.addEventListener("wheel", listen, { passive: false });
    return () => element.removeEventListener("wheel", listen);
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (off || event.altKey || event.ctrlKey || event.metaKey) return;
    const arrow = (
      {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
      } as Record<string, [number, number]>
    )[event.key];
    const handled = () => {
      event.preventDefault();
      // Also keeps Escape from closing a dialog around the cropper.
      event.stopPropagation();
    };
    if (finding) {
      if (event.key === "Escape") {
        handled();
        leaveEyes();
      } else if (arrow) {
        handled();
        if (!finding.keys) say(finding.at.length ? labels.secondEyeKeys : labels.firstEyeKeys);
        setFinding({ ...finding, keys: true, tooClose: false });
        const seen = look!;
        const size = event.shiftKey ? 24 : 4;
        const step = toPhoto(arrow[0] * size, arrow[1] * size, seen.t);
        const next = {
          ...seen,
          x: Math.min(photo.width, Math.max(0, seen.x + step.x / seen.s)),
          y: Math.min(photo.height, Math.max(0, seen.y + step.y / seen.s)),
        };
        setLook(next);
      } else if (event.key === "Enter" || event.key === " ") {
        handled();
        if (finding.keys) pin({ x: look!.x, y: look!.y });
        else {
          setFinding({ ...finding, keys: true });
          say(finding.at.length ? labels.secondEyeKeys : labels.firstEyeKeys);
        }
      }
      return;
    }
    if (arrow) {
      handled();
      const size = STEP * (event.shiftKey ? 5 : 1);
      moveBy(arrow[0] * size, arrow[1] * size);
      // A focused slider reads a change of its own value; up and down change none it has.
      if (event.target === event.currentTarget || arrow[1]) say(labels.moved);
      commit();
    } else if (event.key === "+" || event.key === "=") {
      handled();
      nudge(1);
    } else if (event.key === "-") {
      handled();
      nudge(-1);
    } else if (event.key === "r" || event.key === "R") {
      handled();
      turn(event.shiftKey ? -1 : 1);
    } else if (event.key === "0") {
      handled();
      undo();
    }
  };

  // ---- what is drawn
  const onScreen = (point: CropPoint): CropPoint => {
    const step = toScreen(point.x - shown.x, point.y - shown.y, shown.t);
    return { x: stage.width / 2 + step.x * shown.s, y: stage.height / 2 + step.y * shown.s };
  };
  const pins = marks?.at.map(onScreen) ?? [];
  const moved =
    photo && framing
      ? framing.quarter % 4 !== 0 ||
        framing.straighten !== 0 ||
        framing.zoom !== 1 ||
        Math.abs(framing.x - photo.width / 2) > 1 ||
        Math.abs(framing.y - photo.height / 2) > 1
      : false;

  // Where the photo stands, in steps of the arrow keys, for the two sliders a screen reader works.
  const place =
    photo && drawn
      ? toScreen(photo.width / 2 - drawn.x, photo.height / 2 - drawn.y, drawn.turn)
      : { x: 0, y: 0 };
  const unit = drawn ? drawn.width * STEP : 1;
  const reach = photo ? Math.ceil(Math.hypot(photo.width, photo.height) / 2 / unit) : 1;
  const position = (axis: "x" | "y") => {
    const value = Math.round(place[axis] / unit) || 0;
    const across = axis === "x";
    return (
      <BaseSlider.Root
        data-slot="photo-cropper-position"
        min={-reach}
        max={reach}
        value={value}
        disabled={off}
        onValueChange={(next) => {
          const by = (next - value) * STEP;
          moveBy(across ? by : 0, across ? 0 : by);
          commit();
        }}
        // Draws nothing: the stage is what a finger takes hold of.
        className="sr-only opacity-0"
      >
        <BaseSlider.Control>
          <BaseSlider.Track>
            <BaseSlider.Thumb
              inputRef={across ? acrossRef : undefined}
              // Every arrow works from the first, so the keyboard stops here once.
              tabIndex={across ? undefined : -1}
              getAriaLabel={() => (across ? labels.across : labels.upright)}
              getAriaValueText={(_, steps) =>
                steps === 0
                  ? labels.centred
                  : (across ? labels.acrossBy : labels.uprightBy)(Math.round(steps * STEP * 100))
              }
            />
          </BaseSlider.Track>
        </BaseSlider.Control>
      </BaseSlider.Root>
    );
  };

  const tip = finding
    ? finding.tooClose
      ? labels.tooClose
      : finding.keys
        ? finding.at.length
          ? labels.secondEyeKeys
          : labels.firstEyeKeys
        : finding.at.length
          ? labels.secondEye
          : labels.firstEye
    : "";
  const line = (words: string) => <span dir={lineDirection(words)}>{words}</span>;

  const content = (
    <DirectionProvider direction="ltr">
      {/* The photo and its ruler keep their direction, and left stays left in the rows of buttons. */}
      <div dir="ltr" className="flex flex-col gap-(--merino-gap-stack)">
        <div
          ref={stageRef}
          data-slot="photo-cropper-stage"
          role="group"
          aria-label={labels.photo}
          tabIndex={-1}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          // Before the position sliders: a slider takes every arrow for its own value and lets none out.
          onKeyDownCapture={onKeyDown}
          className={cn(
            "relative h-78 touch-none overflow-hidden rounded-card bg-(--merino-photo-cropper-ground,var(--merino-fill)) outline-none select-none max-sm:h-74",
            "focus-visible:shadow-(--merino-focus-ring) has-[input:focus-visible]:shadow-(--merino-focus-ring)",
            off
              ? "cursor-default"
              : finding
                ? "cursor-crosshair"
                : "cursor-grab active:cursor-grabbing",
            disabled && "opacity-60",
          )}
        >
          {photo && current ? (
            <img
              data-slot="photo-cropper-photo"
              src={current.url}
              alt=""
              draggable={false}
              className="pointer-events-none absolute top-0 left-0 max-h-none max-w-none origin-top-left"
              style={{
                width: photo.width,
                height: photo.height,
                transform: `translate(${stage.width / 2}px, ${stage.height / 2}px) rotate(${shown.t}deg) scale(${shown.s}) translate(${-shown.x}px, ${-shown.y}px)`,
              }}
            />
          ) : null}
          {photo ? (
            <div
              aria-hidden="true"
              data-slot="photo-cropper-frame"
              className={cn(
                "pointer-events-none absolute",
                "shadow-[0_0_0_1.5px_var(--merino-neutral-0),0_0_0_2.5px_color-mix(in_oklab,var(--merino-neutral-1000)_28%,transparent),0_0_0_200vmax_var(--merino-fill),0_0_0_200vmax_var(--merino-photo-cropper-veil)]",
                surround === "dark"
                  ? "[--merino-photo-cropper-veil:var(--merino-photo-chip)]"
                  : "[--merino-photo-cropper-veil:color-mix(in_oklab,var(--merino-glass-stuck,var(--merino-surface-overlay))_72%,transparent)]",
                shape === "circle" ? "rounded-[50%]" : "rounded-overlay",
                "transition-[border-radius,opacity] duration-(--merino-dur-base) motion-reduce:transition-none in-data-[motion=reduced]:transition-none",
                finding && "opacity-0",
                "forced-colors:outline-2 forced-colors:outline-[CanvasText]",
              )}
              style={{
                width: frameWidth,
                height: frameWidth / aspect,
                left: (stage.width - frameWidth) / 2,
                top: (stage.height - frameWidth / aspect) / 2,
              }}
            >
              <div
                data-slot="photo-cropper-grid"
                data-grid={grid.on ? (grid.fine ? "fine" : "thirds") : undefined}
                className={cn(
                  "absolute inset-0 overflow-hidden rounded-[inherit] transition-opacity duration-(--merino-dur-base)",
                  grid.on ? "opacity-60" : "opacity-0 delay-(--merino-dur-slow)",
                )}
              >
                {(grid.fine ? [1, 2, 3, 4, 5, 6, 7] : [1, 2]).map((index) => {
                  const share = `${(index / (grid.fine ? 8 : 3)) * 100}%`;
                  return (
                    <span key={index}>
                      <span
                        className="absolute inset-x-0 h-px bg-(--merino-neutral-0)"
                        style={{ top: share }}
                      />
                      <span
                        className="absolute inset-y-0 w-px bg-(--merino-neutral-0)"
                        style={{ left: share }}
                      />
                    </span>
                  );
                })}
              </div>
            </div>
          ) : null}
          {/* For forced colours: over the veil, and it takes no room from the stage's measures. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] border border-(--merino-control-edge)"
          />
          {marks ? (
            <div
              aria-hidden="true"
              data-slot="photo-cropper-eyes"
              className={cn("pointer-events-none", marks.going && ["opacity-0", fading])}
            >
              {pins[1] ? (
                <span
                  className="absolute top-0 left-0 -mt-px h-0.5 origin-left bg-(--merino-neutral-0) shadow-[0_0_0_1px_var(--merino-photo-chip)]"
                  style={{
                    width: Math.hypot(pins[1].x - pins[0]!.x, pins[1].y - pins[0]!.y),
                    transform: `translate(${pins[0]!.x}px, ${pins[0]!.y}px) rotate(${Math.atan2(pins[1].y - pins[0]!.y, pins[1].x - pins[0]!.x)}rad)`,
                  }}
                />
              ) : null}
              {pins.map((at, index) => (
                <span
                  key={index}
                  data-slot="photo-cropper-pin"
                  className={cn(dot, "-mt-[9px] -ml-[9px] size-[18px]")}
                  style={{ transform: `translate(${at.x}px, ${at.y}px)` }}
                >
                  <span className="absolute inset-[3px] rounded-full bg-(--merino-neutral-0)" />
                </span>
              ))}
            </div>
          ) : null}
          {finding?.keys ? (
            <span
              aria-hidden="true"
              data-slot="photo-cropper-cross"
              className="pointer-events-none absolute size-7 drop-shadow-[0_0_2px_var(--merino-neutral-1000)]"
              style={{ left: stage.width / 2 - 14, top: stage.height / 2 - 14 }}
            >
              <span className="absolute inset-x-0 top-[13px] h-0.5 bg-(--merino-neutral-0)" />
              <span className="absolute inset-y-0 left-[13px] w-0.5 bg-(--merino-neutral-0)" />
            </span>
          ) : null}
          {finding ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-2 top-3 flex justify-center"
            >
              <span
                data-slot="photo-cropper-tip"
                data-theme="dark"
                dir={lineDirection(tip)}
                className="rounded-full bg-(--merino-photo-chip) px-3 py-1.5 text-center text-ui-sm font-medium text-fg"
              >
                {tip}
              </span>
            </span>
          ) : null}
          {failed ? (
            <p
              role="alert"
              dir={lineDirection(labels.unreadable)}
              className="absolute inset-0 grid place-items-center p-6 text-center text-ui-sm text-fg-muted"
            >
              {labels.unreadable}
            </p>
          ) : null}
          {position("x")}
          {position("y")}
        </div>
        <div data-slot="photo-cropper-zoom" className="flex items-center gap-3">
          <IconButton
            label={labels.zoomOut}
            className={roundButton}
            container={container}
            disabled={off || zoom <= 1.001}
            focusableWhenDisabled
            onClick={() => nudge(-1)}
          >
            {glyph("M3.5 8h9")}
          </IconButton>
          <Slider
            aria-label={labels.zoom}
            className="min-w-0 flex-1"
            min={1}
            max={Math.max(1.001, zoomTop, zoom)}
            step={0.01}
            largeStep={0.25}
            format={{ style: "percent" }}
            value={zoom}
            disabled={off || zoomTop <= 1}
            onValueChange={(next) => {
              leaveEyes(false);
              zoomTo(next as number);
            }}
            onValueCommitted={commit}
          />
          <IconButton
            label={labels.zoomIn}
            className={roundButton}
            container={container}
            disabled={off || zoom >= zoomTop - 0.001}
            focusableWhenDisabled
            onClick={() => nudge(1)}
          >
            {glyph("M3.5 8h9M8 3.5v9")}
          </IconButton>
        </div>
        <div data-slot="photo-cropper-turn" className="flex items-center justify-center gap-3">
          <IconButton
            label={labels.turnLeft}
            className={roundButton}
            container={container}
            disabled={off}
            onClick={() => turn(-1)}
          >
            {glyph("M3 6.5h3.5M3 6.5V3M3.2 6.3A5 5 0 1 1 3.3 10")}
          </IconButton>
          {straighten ? (
            <PhotoCropperRuler
              value={framing?.straighten ?? 0}
              disabled={off}
              label={labels.straighten}
              text={(degrees) => (degrees === 0 ? labels.straight : labels.degrees(degrees))}
              onChange={(degrees, jump) => {
                leaveEyes(false);
                if (jump) glide("--merino-spring-layout");
                setGrid({ fine: true, on: true });
                change({ ...latest.current!, straighten: degrees });
              }}
              onCommit={() => {
                setGrid((now) => ({ ...now, on: false }));
                commit();
              }}
            />
          ) : null}
          <IconButton
            label={labels.turnRight}
            className={roundButton}
            container={container}
            disabled={off}
            onClick={() => turn(1)}
          >
            {glyph("M13 6.5H9.5M13 6.5V3M12.8 6.3A5 5 0 1 0 12.7 10")}
          </IconButton>
        </div>
        <div className="flex min-h-(--merino-control-h-md) flex-wrap items-center justify-between gap-2">
          {eyes ? (
            <Button
              data-slot="photo-cropper-eyes-button"
              variant={finding ? "primary" : "soft"}
              size="sm"
              aria-pressed={finding !== undefined}
              disabled={off}
              onClick={(event: MouseEvent) =>
                // A press with no pointer comes from a key or a screen reader, so the keys find the eyes.
                finding ? leaveEyes() : startEyes(event.detail === 0)
              }
            >
              {glyph(
                "M7.25 8h1.5M5 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm6 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
              )}
              {line(labels.eyes)}
            </Button>
          ) : (
            <span />
          )}
          <Button
            data-slot="photo-cropper-undo"
            variant="ghost"
            size="sm"
            className={cn((!moved || finding) && "invisible")}
            disabled={off}
            onClick={undo}
          >
            {line(labels.undo)}
          </Button>
        </div>
        <span role="status" data-slot="photo-cropper-announcement" className="sr-only">
          <span dir={lineDirection(said)}>{said}</span>
        </span>
      </div>
    </DirectionProvider>
  );

  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        ...({
          "data-slot": "photo-cropper",
          "data-shape": shape,
          "data-surround": surround,
          "data-state": failed ? "error" : !ready ? "loading" : finding ? "eyes" : "framing",
          "data-disabled": disabled ? "" : undefined,
        } as Record<`data-${string}`, string>),
        style,
        className: cn("w-full min-w-0 text-fg", className),
        children: content,
      },
      props,
    ),
  });
}
