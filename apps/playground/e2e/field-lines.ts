import { expect, test, type Locator, type Page } from "@playwright/test";
import { controlLine, openItem, settled, themes } from "./helpers";

// neutral-300 on light, and neutral-0 at 16 % on dark: the colour of --merino-border-strong.
const quietLine = { light: "oklch(0.88 0.006 255)", dark: "oklch(0.995 0.002 255 / 0.16)" };

const sides = ["top", "right", "bottom", "left"] as const;

const outline = (box: Locator) =>
  box.evaluate((element, sides) => {
    const style = getComputedStyle(element);
    const read = (side: string, part: string) => style.getPropertyValue(`border-${side}-${part}`);
    return {
      lines: sides.map((side) => `${read(side, "width")} ${read(side, "color")}`),
      shadow: style.boxShadow,
    };
  }, sides);

const even = (colour: string) => ({ lines: sides.map(() => `1px ${colour}`), shadow: "none" });

/**
 * Intent: the request to replace the thicker line under a field, which dropdowns had too, by one thin,
 * even border all round: light at rest and darker when used, as on the pictures that came with it.
 */
export function describeField(
  id: string,
  /** The field's slot, or for a field that shows only after a press, the steps that show it without focus. */
  field: string | ((page: Page) => Promise<Locator>),
): void {
  for (const theme of themes)
    test(`${id} has one thin, even line all round, ${theme}`, async ({ page }) => {
      await openItem(page, id, { theme });
      const box =
        typeof field === "string"
          ? page.locator(`[data-slot="${field}"]`).first()
          : await field(page);
      await settled(page);
      expect(await outline(box)).toEqual(even(quietLine[theme]));
      await box.hover();
      await expect.poll(() => outline(box)).toEqual(even(controlLine[theme]));
    });
}
