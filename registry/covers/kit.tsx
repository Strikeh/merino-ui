import type { CSSProperties, ReactNode } from "react";
import { cn } from "@merino-ui/core";

/**
 * Parts the cover scenes share (`<id>.cover.tsx`, the pictures on the docs overview). Never shipped:
 * no item file may import them.
 */

/** The raised sheet an item lies on when it draws no surface of its own. */
export function Panel({
  className,
  style,
  children,
}: {
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div
      style={style}
      className={cn(
        "rounded-[14px] border border-hairline bg-surface-raised p-4 shadow-ui-lg",
        className,
      )}
    >
      {children}
    </div>
  );
}

const sides = {
  bottom: "to bottom",
  top: "to top",
  right: "to right",
  left: "to left",
} as const;

/**
 * Lets an item run on past what the cover shows. A list, a page or a long menu dissolves at that side
 * instead of ending in a cut line or a scrollbar. It is the containing block of what it holds, or an
 * item's hidden live region would slip past its edge and make the page scroll.
 */
export function Fade({
  to = "bottom",
  from = 60,
  className,
  style,
  children,
}: {
  to?: keyof typeof sides;
  /** Where the fade starts, in percent of the box. */
  from?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const mask = `linear-gradient(${sides[to]}, #000 ${from}%, transparent)`;
  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{ ...style, maskImage: mask }}
    >
      {children}
    </div>
  );
}

/** A page in miniature: the frame a block or screen sits in, cut from one sheet with soft corners. */
export function Page({
  className,
  style,
  children,
}: {
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div
      style={style}
      className={cn(
        "overflow-hidden rounded-[18px] border border-hairline bg-bg shadow-ui-lg",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * Something taller than the cover. It starts under the top edge and dissolves at the bottom, which is
 * the bottom of the tile.
 */
export function Tall({
  from = 66,
  className,
  children,
}: {
  /** Where the fade starts, in percent of the cover. */
  from?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Fade from={from} className={cn("flex size-full justify-center px-[8%] pt-[7%]", className)}>
      {children}
    </Fade>
  );
}

/** A page taller than the cover: only its upper corners show. */
export function TallPage({
  from,
  className,
  children,
}: {
  from?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tall from={from}>
      <div
        className={cn(
          "h-full w-full overflow-hidden rounded-t-[18px] border border-b-0 border-hairline bg-bg p-6",
          className,
        )}
      >
        {children}
      </div>
    </Tall>
  );
}

/**
 * A move in one still. The children stand at the last place in `at`; the earlier places stay behind
 * as fainter copies.
 */
export function Trail({
  at,
  className,
  children,
}: {
  /** One style per moment, first to last, such as an offset or a scale. */
  at: readonly CSSProperties[];
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("grid place-items-center *:[grid-area:1/1]", className)}>
      {/* A faint copy makes a stacking context, so without a z-index it would lie on the last one. */}
      {at.map((style, n) => (
        <div key={n} style={{ zIndex: n, opacity: ((n + 1) / at.length) ** 2, ...style }}>
          {children}
        </div>
      ))}
    </div>
  );
}

const icons = {
  archive: "M2.5 3.5h11v3h-11zM3.5 6.5v6h9v-6M6.5 9h3",
  arrowUp: "M8 12.5v-9M4.5 7 8 3.5 11.5 7",
  bell: "M4 11V7a4 4 0 0 1 8 0v4l1 1.5H3zM6.75 14h2.5",
  bolt: "M9 1.75 3.5 9H8l-1 5.25L12.5 7H8z",
  calendar: "M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 2v2.5M10.5 2v2.5",
  card: "M2 4h12v8.5H2zM2 7h12M4.5 10h2",
  chart: "M3 13V8.5M8 13V3M13 13V6",
  check: "m3.5 8.5 3 3 6-7",
  copy: "M6 6h7.5v7.5H6zM10 6V2.5H2.5V10H6",
  download: "M8 2.5v7.5M5 7.5 8 10.5l3-3M3 13.5h10",
  edit: "m3 13 .6-2.6L10.8 3.2l2 2L5.6 12.4z",
  file: "M4 2h5l3 3v9H4zM9 2v3h3",
  folder: "M2 4h4.5L8 5.5h6V13H2z",
  gear: "M8 5.75a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5M8 1.75v2M8 12.25v2M1.75 8h2M12.25 8h2M3.6 3.6 5 5M11 11l1.4 1.4M12.4 3.6 11 5M5 11l-1.4 1.4",
  globe:
    "M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2M2 8h12M8 2c2 2 2.5 4 2.5 6S10 12 8 14c-2-2-2.5-4-2.5-6S6 4 8 2",
  home: "M2.5 7.5 8 3l5.5 4.5V13h-4V9.5h-3V13h-4z",
  image: "M2.5 3h11v10h-11zM3 11l3-3 2.5 2.5L10.5 8.5 13 11M10.25 5.75h.01",
  inbox: "M4.5 3h7L14 9v4H2V9zM2 9h3.5l1 1.75h3l1-1.75H14",
  link: "M6.5 9.5l3-3M7 4.5l1.25-1.25a2.65 2.65 0 0 1 3.75 3.75L10.75 8.25M9 11.5l-1.25 1.25A2.65 2.65 0 0 1 4 9l1.25-1.25",
  lock: "M4 7h8v6.5H4zM5.5 7V5a2.5 2.5 0 0 1 5 0v2",
  mail: "M2 4h12v8.5H2zM2.5 4.5 8 9l5.5-4.5",
  mobile: "M5 2h6v12H5zM7.5 12h1",
  phone: "M3 3h2.5l1 3L5 7.25A8 8 0 0 0 8.75 11L10 9.5l3 1V13A10.5 10.5 0 0 1 3 3",
  plus: "M8 3.5v9M3.5 8h9",
  search: "M7 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M10 10l3.5 3.5",
  send: "M2.5 7.5 13.5 3 9.5 13.5l-2-4.5z",
  share: "M8 9.5V2.5M5.25 5 8 2.25 10.75 5M3.5 8v5.5h9V8",
  spark: "M8 2.25 9.5 6.5 13.75 8 9.5 9.5 8 13.75 6.5 9.5 2.25 8 6.5 6.5z",
  star: "m8 2.25 1.75 3.7 4 .55-2.9 2.8.7 4L8 11.4 4.45 13.3l.7-4-2.9-2.8 4-.55z",
  trash: "M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.5 9h6l.5-9",
  users:
    "M6 3.5a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5M2 13c0-2.25 1.75-3.5 4-3.5s4 1.25 4 3.5M10.5 4a2 2 0 0 1 0 3.75M11.75 9.75C13.25 10.25 14 11.5 14 13",
  wallet: "M2.5 4.5h10v8.5h-10zM2.5 4.5l8-2v2M10 8.75h3.5",
} as const;

export type IconName = keyof typeof icons;

/** A 16 px line icon in the text colour. */
export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={cn("block size-4 shrink-0", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}

/** A square picture of two soft pools of colour, for an avatar or a thumbnail. `hue` is in degrees. */
export function swatch(hue: number): string {
  const tint = (lightness: number, chroma: number, turn: number) =>
    `oklch(${lightness} ${chroma} ${(hue + turn) % 360})`;
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" preserveAspectRatio="none"><defs><radialGradient id="a" cx=".25" cy=".2" r=".9"><stop stop-color="${tint(0.88, 0.09, 40)}"/><stop offset="1" stop-color="${tint(0.88, 0.09, 40)}" stop-opacity="0"/></radialGradient><radialGradient id="b" cx=".85" cy=".95" r=".8"><stop stop-color="${tint(0.5, 0.15, -30)}"/><stop offset="1" stop-color="${tint(0.5, 0.15, -30)}" stop-opacity="0"/></radialGradient></defs><rect width="64" height="64" fill="${tint(0.7, 0.13, 0)}"/><rect width="64" height="64" fill="url(#a)"/><rect width="64" height="64" fill="url(#b)"/></svg>`,
  )}`;
}

/** Quiet bars that stand for the text around an item, so the item is the one thing to read. */
export function Lines({
  widths,
  className,
  bar = "h-2",
}: {
  /** One bar per width, such as "80%". */
  widths: readonly string[];
  className?: string;
  bar?: string;
}) {
  return (
    <div aria-hidden="true" className={cn("flex flex-col gap-2.5", className)}>
      {widths.map((width, n) => (
        <span key={n} style={{ width }} className={cn("rounded-full bg-surface-active/70", bar)} />
      ))}
    </div>
  );
}
