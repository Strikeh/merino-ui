"use client";

import {
  createContext,
  useCallback,
  useContext,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type Ref,
} from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  cn,
  lineDirection,
  useControllableState,
  useIsomorphicLayoutEffect,
  usePrefersReducedMotion,
} from "@merino-ui/core";
import { Button } from "../button/button";
import { createBeamDrawing, type BeamPace } from "./beam-drawing";
import { linkKey, type BeamLink, type BeamShape } from "./beam-model";

export type { BeamLink, BeamPace, BeamShape };

export interface BeamActions {
  /** Sends one light from a point, or without one from the next start in turn. */
  send: (from?: string) => void;
}

export interface BeamWords {
  pause: string;
  play: string;
  /** The sentence a screen reader gets for one line. */
  link: (from: string, to: string) => string;
}

const english: BeamWords = {
  pause: "Pause",
  play: "Play",
  link: (from, to) => `From ${from} to ${to}.`,
};

export interface BeamProps extends Omit<
  ComponentProps<"div">,
  "className" | "style" | "ref" | "aria-label"
> {
  /** Names the whole for a screen reader. */
  label: string;
  links: BeamLink[];
  /** Milliseconds between two lights. false moves light only on send. */
  every?: number | false;
  shape?: BeamShape;
  pace?: BeamPace;
  actionsRef?: Ref<BeamActions>;
  /** Called with a point's id each time a light reaches it. */
  onArrive?: (id: string) => void;
  paused?: boolean;
  defaultPaused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  /** Shows the Pause button while lights loop. */
  pausable?: boolean;
  words?: Partial<BeamWords>;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
  render?: useRender.ComponentProps<"div">["render"];
}

interface Point {
  element: Element;
  label: string;
}

const BeamContext = createContext<((id: string, point: Point) => () => void) | null>(null);

function PauseIcon({ paused }: { paused: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d={paused ? "M5.5 3.75 12 8l-6.5 4.25z" : "M5.75 3.75v8.5M10.25 3.75v8.5"} />
    </svg>
  );
}

/**
 * Lines between elements a person places themselves, with a light that runs along them and round every
 * element it reaches. The order of the light follows from the links.
 */
export function Beam({
  label,
  links,
  every = 2600,
  shape = "curved",
  pace = "calm",
  actionsRef,
  onArrive,
  paused: pausedProp,
  defaultPaused = false,
  onPausedChange,
  pausable = true,
  words,
  className,
  ref,
  render,
  children,
  ...props
}: BeamProps) {
  const [paused, setPaused] = useControllableState({
    value: pausedProp,
    defaultValue: defaultPaused,
    onChange: onPausedChange,
  });
  const reduced = usePrefersReducedMotion();
  const [still, setStill] = useState(false);
  const [points, setPoints] = useState<ReadonlyMap<string, Point>>(() => new Map());
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const drawingRef = useRef<ReturnType<typeof createBeamDrawing>>(null);
  const arrive = useRef(onArrive);
  const text = { ...english, ...words };

  const register = useCallback((id: string, point: Point) => {
    setPoints((all) => new Map(all).set(id, point));
    return () =>
      setPoints((all) => {
        if (all.get(id) !== point) return all;
        const rest = new Map(all);
        rest.delete(id);
        return rest;
      });
  }, []);

  const options = () => ({
    links,
    shape,
    pace,
    every,
    paused,
    onArrive: (id: string) => arrive.current?.(id),
    onStill: setStill,
  });
  const latest = useRef(options);
  useIsomorphicLayoutEffect(() => {
    arrive.current = onArrive;
    latest.current = options;
  });

  useIsomorphicLayoutEffect(() => {
    const drawing = createBeamDrawing(rootRef.current!, svgRef.current!, latest.current());
    drawingRef.current = drawing;
    return () => {
      drawing.destroy();
      drawingRef.current = null;
    };
    // A render prop that changes the root element needs a new drawing on it.
  }, [render]);

  useIsomorphicLayoutEffect(() => {
    drawingRef.current?.setPoints(new Map([...points].map(([id, { element }]) => [id, element])));
  }, [points, render]);

  // The links are compared by what they say, since a caller may write them in place.
  const linksKey = links.map(linkKey).join();
  useIsomorphicLayoutEffect(() => {
    drawingRef.current?.update(latest.current());
  }, [linksKey, shape, pace, every, paused, reduced]);

  useImperativeHandle(actionsRef, () => ({ send: (from) => drawingRef.current?.send(from) }), []);

  const sentences = links.flatMap((link) => {
    const from = points.get(link.from);
    const to = points.get(link.to);
    return from && to ? [{ key: linkKey(link), words: text.link(from.label, to.label) }] : [];
  });

  return useRender({
    defaultTagName: "div",
    render,
    ref: ref ? [rootRef, ref] : rootRef,
    props: {
      ...mergeProps<"div">(
        {
          role: "group",
          "aria-label": label,
          className: cn("relative isolate", className),
          ["data-slot" as string]: "beam",
          ["data-state" as string]: still
            ? "still"
            : paused
              ? "paused"
              : every === false
                ? "waiting"
                : "playing",
        },
        props,
      ),
      // Ours wraps the caller's, so it is set after the merge.
      children: (
        <>
          <BeamContext value={register}>{children}</BeamContext>
          <svg
            ref={svgRef}
            data-slot="beam-drawing"
            aria-hidden="true"
            className="group/beam pointer-events-none absolute inset-0 z-1 size-full overflow-visible opacity-0 transition-opacity duration-(--merino-dur-base) ease-(--merino-ease-standard) data-measured:opacity-100"
          >
            <g />
            <g />
          </svg>
          <ul data-slot="beam-sentences" className="sr-only">
            {sentences.map((sentence) => (
              <li key={sentence.key}>
                <span dir={lineDirection(sentence.words)}>{sentence.words}</span>
              </li>
            ))}
          </ul>
          {pausable && every !== false ? (
            // With less motion there is nothing to pause, but the room stays so nothing shifts.
            <div
              data-slot="beam-controls"
              className={cn("relative z-2 flex justify-end", still && "invisible")}
            >
              <Button
                data-slot="beam-pause"
                variant="ghost"
                size="sm"
                iconOnly
                aria-label={paused ? text.play : text.pause}
                onClick={() => setPaused(!paused)}
              >
                <PauseIcon paused={paused} />
              </Button>
            </div>
          ) : null}
        </>
      ),
    },
  });
}

export interface BeamPointProps extends Omit<
  ComponentProps<"div">,
  "id" | "className" | "style" | "ref"
> {
  /** The name the links use. */
  id: string;
  /** The name a screen reader hears in each line's sentence. */
  label: string;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
  render?: useRender.ComponentProps<"div">["render"];
}

/** One end of a line. It adds no look of its own. */
export function BeamPoint({ id, label, className, ref, render, ...props }: BeamPointProps) {
  const register = useContext(BeamContext);
  if (!register) throw new Error("BeamPoint must stand inside Beam.");
  const [node, setNode] = useState<Element | null>(null);

  useIsomorphicLayoutEffect(() => {
    if (node) return register(id, { element: node, label });
  }, [node, id, label, register]);

  return useRender({
    defaultTagName: "div",
    render,
    ref: ref ? [setNode, ref] : setNode,
    props: mergeProps<"div">(
      {
        className: cn(className),
        ["data-slot" as string]: "beam-point",
        ["data-beam-point" as string]: id,
      },
      props,
    ),
  });
}
