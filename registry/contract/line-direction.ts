import { screen } from "@testing-library/react";

/**
 * A sentence a page passes in for its right-to-left readers. It opens with a Latin word, so its first letter
 * says nothing about its direction, and it is written as escapes so an editor cannot turn it round.
 */
export const hebrewLine = "Merino \u05de\u05d5\u05db\u05df.";

/** The element that takes the sentence out of the page's direction, or null when nothing does. */
export const turnedBy = (): Element | null => screen.getByText(hebrewLine).closest("[dir], bdi");

/**
 * Whether a sentence an item writes in English keeps its own order on a right-to-left page. For a sentence no
 * demo shows; `right-to-left-lines.spec.ts` reads the others as a browser draws them.
 */
export const keepsItsOrder = (sentence: string): boolean =>
  screen.getByText(sentence).closest('bdi, [dir="ltr"]') !== null;
