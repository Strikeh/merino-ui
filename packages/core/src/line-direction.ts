import type { ReactNode } from "react";

// Hebrew, Arabic and the other scripts written from right to left, with Arabic's presentation forms.
const rightToLeftLetter =
  /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc\u{10800}-\u{10fff}\u{1e800}-\u{1efff}]/u;

/**
 * The dir of a line that is English until a caller replaces it, on an element inside the line's block:
 * a right-to-left page would otherwise put an opening digit last and a closing full stop first. Text with
 * a right-to-left letter gets none and follows the page. A <bdi> would go by the first letter instead, and
 * turn a Hebrew or Arabic line that opens with a unit or a product's name.
 */
export function lineDirection(text: ReactNode): "ltr" | undefined {
  if (typeof text !== "string" || !/\p{L}/u.test(text)) return undefined;
  return rightToLeftLetter.test(text) ? undefined : "ltr";
}
