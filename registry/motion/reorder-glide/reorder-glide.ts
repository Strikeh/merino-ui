"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

/** The foundation's switch wins over the system setting, as it does for the CSS tokens. */
function reducedMotion(element: HTMLElement): boolean {
  const forced = element.closest("[data-motion]")?.getAttribute("data-motion");
  if (forced) return forced === "reduced";
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

interface Place {
  left: number;
  top: number;
}

function rowsOf(root: HTMLElement): HTMLElement[] {
  return [...root.children].filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && child.dataset["glideKey"] !== undefined,
  );
}

/**
 * Offsets ignore transforms and scrolling, but each counts from the nearest positioned ancestor, so
 * they are summed up to the page: a move of any box around the list then counts too.
 */
function placeOnPage(row: HTMLElement): Place {
  const place = { left: row.offsetLeft, top: row.offsetTop };
  for (let box = row.offsetParent; box instanceof HTMLElement; box = box.offsetParent) {
    place.left += box.offsetLeft + box.clientLeft;
    place.top += box.offsetTop + box.clientTop;
  }
  return place;
}

/** The rows on screen by key. A row in a hidden list has no box, and so no place to glide from. */
function placesOf(root: HTMLElement | null): Map<string, Place> {
  const places = new Map<string, Place>();
  for (const row of root ? rowsOf(root) : [])
    if (row.getClientRects().length > 0)
      places.set(row.dataset["glideKey"] ?? "", placeOnPage(row));
  return places;
}

/**
 * Plays a glide for every direct child (marked data-glide-key) whose place on the page changes with
 * the order, from where it stood just before. The inverse offset is composed with the transform a
 * child already has and the child's own inline transform is put back afterwards.
 */
export function useReorderGlide(
  ref: RefObject<HTMLElement | null>,
  order: readonly string[],
): void {
  const signature = order.join("\u0000");
  const shown = useRef(signature);
  // Places kept from the last order go stale when anything moves the list, and by the time an effect
  // runs React has moved the rows. Rendering the new order is the last moment to read the old places;
  // they never reach the output, so a render that is repeated or thrown away does no harm.
  // eslint-disable-next-line react-hooks/refs -- see above
  const before = shown.current === signature ? undefined : placesOf(ref.current);
  useLayoutEffect(() => {
    // React also runs this again when a suspended or hidden list comes back with the order it had.
    if (shown.current === signature) return;
    shown.current = signature;
    const root = ref.current;
    if (!root || !before) return;
    const moves: { child: HTMLElement; inverse: string; inline: string }[] = [];
    // Every read comes before the first write, so the new layout is measured once.
    for (const child of rowsOf(root)) {
      const from = before.get(child.dataset["glideKey"] ?? "");
      if (!from || reducedMotion(child)) continue;
      const to = placeOnPage(child);
      const dx = from.left - to.left;
      const dy = from.top - to.top;
      if (dx === 0 && dy === 0) continue;
      const own = getComputedStyle(child).transform;
      moves.push({
        child,
        inverse: "translate(" + dx + "px, " + dy + "px)" + (own === "none" ? "" : " " + own),
        inline: child.style.transform,
      });
    }
    for (const { child, inverse } of moves) {
      child.removeAttribute("data-gliding");
      child.style.transform = inverse;
    }
    if (moves.length > 0) {
      // Reading a layout property commits the inverse transforms before the transition is switched on.
      void root.offsetWidth;
      for (const { child, inline } of moves) {
        child.setAttribute("data-gliding", "true");
        child.style.transform = inline;
      }
    }
  }, [ref, signature, before]);
}
