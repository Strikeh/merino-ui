import type { FocusEvent } from "react";

/**
 * Scrolls the item that takes keyboard focus fully into view: the onFocus of a list whose arrow keys
 * move focus. Browsers do not scroll to a focused item that is already partly in view, and Base UI
 * scrolls only the list element, so in a scroll container around it the item could stay cut off.
 */
export function scrollToFocusedItem({ currentTarget, target }: FocusEvent<Element>): void {
  // React also bubbles focus from a popup an item opened, which is outside the list in the DOM.
  if (!currentTarget.contains(target)) return;
  // A mouse press focuses too, and the list should not slide under the pointer mid-press.
  if (!target.matches(":focus-visible")) return;
  // Instant, because WebKit drops a smooth scroll that starts as an item takes focus, so a container
  // with scroll-behavior: smooth would stay where it was. jsdom has no scrollIntoView.
  target.scrollIntoView?.({ behavior: "instant", block: "nearest", inline: "nearest" });
}
