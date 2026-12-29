import { expect, test, type Page } from "@playwright/test";
import { accents, openItem, ratiosOnCard, themes, type Mark } from "./helpers";

export interface AccentMark extends Mark {
  item: string;
  part: string;
  /** The WCAG minimum: 3 for a mark (1.4.11), 4.5 for text (1.4.3). Defaults to 3. */
  min?: number;
  /** Brings the item into the state that draws the mark. */
  act?: (page: Page) => Promise<void>;
}

/** One test per mark and theme: its drawn colour holds the minimum at every accent hue. */
export function testAccentMarks(marks: readonly AccentMark[]): void {
  for (const { item, part, min = 3, act, ...mark } of marks)
    for (const theme of themes)
      test(`${item} draws its accent ${part} at ${min}:1 or more, ${theme}`, async ({ page }) => {
        await openItem(page, item, { theme });
        await act?.(page);
        const ratios = await ratiosOnCard(page, mark);
        expect(ratios).toHaveLength(accents.length);
        expect(ratios.filter(({ ratio }) => ratio < min)).toEqual([]);
      });
}
