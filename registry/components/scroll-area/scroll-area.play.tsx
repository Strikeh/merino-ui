"use client";

import { useRef, useState } from "react";
import { cn, usePrefersReducedMotion } from "@merino-ui/core";
import {
  ScrollArea,
  type ScrollAreaOrientation,
  type ScrollAreaProps,
  type ScrollAreaScrollbar,
} from "./scroll-area";

type Values = Record<string, string | number | boolean>;
type Looks = Pick<ScrollAreaProps, "fade" | "scrollbar">;

/** Each kind of source has its own hue, so a file and the source it came with look alike. */
const kinds = {
  sheet: { hue: "meadow", icon: "M2.5 3.5h11v9h-11zM2.5 6.5h11M2.5 9.5h11M6.5 6.5v6" },
  page: { hue: "cobalt", icon: "M4 2.5h5l3 3v8H4zM9 2.5v3h3M6 8.5h4M6 11h4" },
  talk: { hue: "iris", icon: "M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z" },
  map: {
    hue: "ember",
    icon: "M8 14c3-3 4.5-5.2 4.5-7.2a4.5 4.5 0 0 0-9 0C3.5 8.8 5 11 8 14zM8 5.5v2.5",
  },
  sound: { hue: "rose", icon: "M3 6.5v3M5.5 4.5v7M8 2.5v11M10.5 5v6M13 6.5v3" },
} as const;

const sources = [
  {
    id: "rates",
    kind: "sheet",
    title: "Courier rates from January",
    from: "Price list",
    quotes: 4,
  },
  {
    id: "late",
    kind: "talk",
    title: "Where parcels arrive late",
    from: "Support inbox",
    quotes: 6,
  },
  {
    id: "boxes",
    kind: "page",
    title: "Box sizes that cost extra",
    from: "Warehouse guide",
    quotes: 3,
  },
  { id: "returns", kind: "sheet", title: "Returns by region", from: "Autumn report", quotes: 5 },
  {
    id: "depot",
    kind: "sound",
    title: "Call with the Ghent depot",
    from: "Recording",
    quotes: 7,
  },
  {
    id: "saturday",
    kind: "map",
    title: "Who delivers on Saturday",
    from: "Coverage map",
    quotes: 2,
  },
  {
    id: "switch",
    kind: "page",
    title: "How the last switch went",
    from: "Project notes",
    quotes: 1,
  },
  {
    id: "reviews",
    kind: "talk",
    title: "What buyers say about delivery",
    from: "Reviews",
    quotes: 9,
  },
] as const;

const files = [
  { name: "rates-january.csv", source: "rates" },
  { name: "box-sizes.pdf", source: "boxes" },
  { name: "returns-autumn.xlsx", source: "returns" },
  { name: "depot-call.m4a", source: "depot" },
  { name: "saturday-map.png", source: "saturday" },
  { name: "switch-notes.docx", source: "switch" },
] as const;

type SourceId = (typeof sources)[number]["id"];

function KindIcon({ kind }: { kind: keyof typeof kinds }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4 shrink-0 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.25]"
    >
      <path d={kinds[kind].icon} />
    </svg>
  );
}

function KindMark({ kind }: { kind: keyof typeof kinds }) {
  return (
    <span
      data-accent={kinds[kind].hue}
      className="grid size-8 shrink-0 place-items-center rounded-piece bg-accent-subtle text-accent-text"
    >
      <KindIcon kind={kind} />
    </span>
  );
}

const quoted = (quotes: number) => `${quotes} ${quotes === 1 ? "quote" : "quotes"}`;

/** Two areas in one card: the list scrolls down, the row of files sideways. A file finds its source. */
export function SourcesAndFiles({ fade, scrollbar }: Looks) {
  const [marked, setMarked] = useState<SourceId | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const reduced = usePrefersReducedMotion();

  const find = (id: SourceId) => {
    if (id === marked) return setMarked(null);
    setMarked(id);
    list.current
      ?.querySelector(`[data-source="${id}"]`)
      ?.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <section
      aria-label="Sources"
      // The card cuts off what stands out of it, so a focus ring in it lies on the inside.
      className="w-full max-w-96 overflow-hidden rounded-card border border-hairline bg-surface text-ui-sm text-fg shadow-ui-md [--merino-focus-ring:inset_0_0_0_2px_var(--merino-ring)]"
    >
      <header className="flex items-baseline justify-between gap-4 border-b border-hairline py-3 ps-4 pe-5">
        <span className="truncate font-medium">Which courier next year?</span>
        <span className="whitespace-nowrap text-fg-muted">{sources.length} sources</span>
      </header>
      <ScrollArea
        aria-label="Sources"
        fade={fade}
        scrollbar={scrollbar}
        className="h-62"
        viewportClassName="py-1.5 ps-1.5 pe-3"
      >
        <ul ref={list}>
          {sources.map(({ id, kind, title, from, quotes }) => (
            <li key={id} data-source={id} aria-current={id === marked || undefined}>
              <a
                href={`#${id}`}
                className={cn(
                  "flex items-center gap-3 rounded-control py-2 ps-2.5 pe-2 text-fg no-underline",
                  "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
                  id === marked ? "bg-fill-hover" : "hover:bg-fill",
                )}
              >
                <KindMark kind={kind} />
                <span className="grid min-w-0 grow">
                  <span className="truncate font-medium">{title}</span>
                  <span className="truncate text-ui-xs text-fg-muted">{from}</span>
                </span>
                <span className="shrink-0 text-ui-xs text-fg-muted tabular-nums">
                  {quoted(quotes)}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </ScrollArea>
      <ScrollArea
        orientation="horizontal"
        aria-label="Files"
        fade={fade}
        scrollbar={scrollbar}
        className="border-t border-hairline"
      >
        {/* The room under the files is the scrollbar's, so it never lies over them. */}
        <ul className="flex w-max gap-2 px-4 pt-3 pb-4">
          {files.map(({ name, source }) => {
            const { kind } = sources.find(({ id }) => id === source)!;
            return (
              <li key={name}>
                <button
                  type="button"
                  aria-pressed={source === marked}
                  onClick={() => find(source)}
                  className={cn(
                    "flex h-8 items-center gap-1.5 rounded-button border border-hairline ps-2 pe-2.5 text-ui-xs font-medium pointer-coarse:min-h-(--merino-hit-min)",
                    "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
                    source === marked ? "bg-fill-hover" : "bg-surface hover:bg-fill",
                  )}
                >
                  <span data-accent={kinds[kind].hue} className="text-accent-text">
                    <KindIcon kind={kind} />
                  </span>
                  {name}
                </button>
              </li>
            );
          })}
        </ul>
      </ScrollArea>
    </section>
  );
}

/** The same sources as tiles: in one row they scroll sideways, in two rows both ways. */
function Tiles({ orientation, fade, scrollbar }: Looks & { orientation: "horizontal" | "both" }) {
  return (
    <ScrollArea
      orientation={orientation}
      aria-label="Sources"
      fade={fade}
      scrollbar={scrollbar}
      className={cn(
        "w-full max-w-96 rounded-card border border-hairline bg-surface text-ui-sm text-fg",
        orientation === "both" && "h-56",
      )}
    >
      {/* The room under the tiles is the scrollbar's. */}
      <ul
        className={cn(
          "grid w-max grid-flow-col gap-2 p-4 pb-5",
          orientation === "both" && "grid-rows-2",
        )}
      >
        {sources.map(({ id, kind, title, from, quotes }) => (
          <li key={id} className="flex w-44 flex-col items-start gap-3 rounded-control bg-fill p-3">
            <KindMark kind={kind} />
            <span className="font-medium text-pretty">{title}</span>
            <span className="mt-auto text-ui-xs text-fg-muted">
              {from}, {quoted(quotes)}
            </span>
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}

export function Play({ values }: { values: Values }) {
  const orientation = values.orientation as ScrollAreaOrientation;
  const looks = {
    fade: values.fade === true,
    scrollbar: values.scrollbar as ScrollAreaScrollbar,
  };
  if (orientation === "vertical") return <SourcesAndFiles {...looks} />;
  return <Tiles key={orientation} orientation={orientation} {...looks} />;
}

export function snippet() {
  return { children: "…" };
}
