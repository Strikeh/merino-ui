import { expect, test, type Locator, type Page } from "@playwright/test";
import { openItem, settled, themes } from "./helpers";

const slot = (name: string) => `[data-slot="${name}"]`;

export interface Menu {
  /** `data-slot` of the panel and of one of its rows. */
  panel: string;
  row: string;
  /** Opens the first menu of the demo with the pointer. */
  open: (page: Page) => Promise<void>;
  /** Opens it with the keyboard. */
  openKeys: string[];
  /** The key from there to a row that is not disabled, where opening does not land on one. */
  toRow?: string;
  /** What marks the row the keyboard is on. */
  lit?: string;
}

/** How far a row's fill stands off the panel it lies on, in levels of 255, as drawn. */
const offPanel = (row: Locator, panel: string) =>
  row.evaluate((el, panelSlot) => {
    const context = document.createElement("canvas").getContext("2d", {
      willReadFrequently: true,
    })!;
    const paint = (color: string) => {
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data];
    };
    const under = paint(getComputedStyle(el.closest(panelSlot)!).backgroundColor);
    const over = paint(getComputedStyle(el).backgroundColor);
    return Math.max(...under.map((level, n) => Math.abs(level - over[n]!)));
  }, slot(panel));

/**
 * Intent: the request for a smaller corner and a quieter hovered row on Dropdown menu and on every menu
 * built like it, with the row the keyboard is on still easy to find.
 */
export function describeMenu(id: string, { panel, row, open, openKeys, toRow, lit }: Menu): void {
  test(`${id}: the panel and its rows take the menu corner`, async ({ page }) => {
    await openItem(page, id);
    await page.evaluate(() => document.documentElement.setAttribute("data-radius", "14"));
    await open(page);
    await settled(page);
    // The sizes are the token model's (packages/tokens/test/css.test.ts).
    const [ofPanel, ofRow] = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      return ["--merino-radius-menu", "--merino-radius-menu-item"].map((name) =>
        style.getPropertyValue(name).trim(),
      );
    });
    expect(ofPanel).toMatch(/^\d+px$/);
    await expect(page.locator(slot(panel)).first()).toHaveCSS("border-radius", ofPanel!);
    await expect(page.locator(slot(row)).first()).toHaveCSS("border-radius", ofRow!);
  });

  for (const theme of themes)
    test(`${id}: a row under the pointer is quieter than the keyboard's, ${theme}`, async ({
      page,
    }) => {
      await openItem(page, id, { theme });
      await open(page);
      const hovered = page.locator(slot(row)).first();
      await hovered.hover();
      await settled(page);
      const pointer = await offPanel(hovered, panel);

      await openItem(page, id, { theme });
      for (const key of openKeys) await page.keyboard.press(key);
      await expect(page.locator(slot(panel)).first()).toBeVisible();
      // Focus enters the panel a frame after it is drawn; a key pressed before that goes to the trigger.
      await settled(page);
      if (toRow) await page.keyboard.press(toRow);
      const reached = page.locator(`${slot(row)}${lit ?? "[data-highlighted]"}`).first();
      await expect(reached).toBeVisible();
      await settled(page);
      const keyboard = await offPanel(reached, panel);

      expect(pointer, "a hovered row can still be seen").toBeGreaterThanOrEqual(5);
      expect(keyboard, "the keyboard's row stands out more").toBeGreaterThan(pointer);
    });
}
