import { expect, test, type Page } from "@playwright/test";
import { highlight, outline, showForced, slot } from "./forced-colors";

// Intent: "In Windows high contrast mode a selected or keyboard-highlighted item must never be shown by fill
// or text colour alone", and filled bars are not "drawn only as background colours".

const arrowInto = (input: string) => async (page: Page) => {
  await slot(page, input).click();
  await page.keyboard.press("ArrowDown");
};

interface Outlined {
  item: string;
  name: string;
  choose?: (page: Page) => Promise<void>;
  on: string;
  off: string;
}

const outlined: Outlined[] = [
  {
    item: "combobox",
    name: "a combobox's highlighted option",
    choose: arrowInto("combobox-input"),
    on: '[data-slot="combobox-item"][data-highlighted]',
    off: '[data-slot="combobox-item"]:not([data-highlighted])',
  },
  {
    item: "dropdown-menu",
    name: "a menu's highlighted item",
    choose: async (page) => {
      // The pointer: a keyboard already leaves the browser's own focus ring on the item.
      await slot(page, "dropdown-menu-trigger").click();
      await slot(page, "dropdown-menu-item").hover();
    },
    on: '[data-slot="dropdown-menu-item"][data-highlighted]',
    off: '[data-slot="dropdown-menu-item"]:not([data-highlighted])',
  },
];

for (const { item, name, choose, on, off } of outlined) {
  test(`${name} is outlined in forced colours`, async ({ page }) => {
    await showForced(page, item, choose);
    expect(await outline(page, on)).toBe(await highlight(page));
    expect(await outline(page, off)).not.toBe(await highlight(page));
  });
}

const filled = [
  { item: "progress", name: "a progress bar", fill: '[data-slot="progress-indicator"]' },
  { item: "meter", name: "a meter", fill: '[data-slot="meter-indicator"]' },
];

for (const { item, name, fill } of filled) {
  test(`${name}'s filled part stays filled in forced colours`, async ({ page }) => {
    await showForced(page, item);
    const painted = await page
      .locator(fill)
      .first()
      .evaluate((bar) => getComputedStyle(bar).backgroundColor);
    expect(painted).toBe(await highlight(page));
  });
}
