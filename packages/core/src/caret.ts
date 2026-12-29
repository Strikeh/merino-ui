import type { KeyboardEvent } from "react";

/** The part of Base UI's own event this reads, so core needs no Base UI. */
type FieldKeyEvent = KeyboardEvent<HTMLInputElement> & {
  preventBaseUIHandler: () => void;
  readonly baseUIHandlerPrevented?: boolean | undefined;
};

/**
 * Home and End in the input of a Base UI combobox: the onKeyDown of that input, for every key. Base UI
 * answers the two keys itself, but reads the direction only from its DirectionProvider: without one, End
 * leaves the caret out of view on a right-to-left page, and with one that says rtl it swaps the two keys
 * in Firefox. Other keys, and both with a modifier key held, stay with Base UI and the browser.
 */
export function moveCaretToEdge(event: FieldKeyEvent): void {
  const { key, currentTarget: input } = event;
  if (key !== "Home" && key !== "End") return;
  if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
  if (event.baseUIHandlerPrevented || input.readOnly) return;
  event.preventBaseUIHandler();
  // On a Mac the browser scrolls the page with these keys and leaves the caret where it was, so the key
  // is not left to the browser.
  event.preventDefault();
  // A menu around the field would move its highlight with the same key.
  event.stopPropagation();
  const caret = key === "Home" ? 0 : input.value.length;
  input.setSelectionRange(caret, caret);
  // Chromium and WebKit do not scroll to a caret that code has moved. Firefox does, after this.
  const hidden = input.scrollWidth - input.clientWidth;
  const end = getComputedStyle(input).direction === "rtl" ? -hidden : hidden;
  input.scrollLeft = key === "Home" ? 0 : end;
}
