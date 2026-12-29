import { expect, test, type Page } from "@playwright/test";
import { openItem, readFocusInScroller, wrapInScroller } from "./helpers";

// Intent: in a toolbar inside a scroll container, the item that takes keyboard focus is scrolled
// fully into view with its focus ring, and a mouse press leaves the container where it is. Only a
// browser lays out, scrolls and tells keyboard focus from a press.

const toolbar = '[data-slot="toolbar"][aria-label="Text formatting"]';

/** Opens the Toolbar demo with the Text formatting toolbar in a scroll container `width` pixels wide. */
async function openInContainer(page: Page, width: number): Promise<void> {
  await openItem(page, "toolbar");
  await wrapInScroller(page, toolbar, { width });
}

/** The focused item's label, and how many pixels of it or its 4 px ring the container cuts off. */
const readFocus = (page: Page) => readFocusInScroller(page, 4);

const scrollLeft = (page: Page) =>
  page.locator("#scroller").evaluate((scroller) => scroller.scrollLeft);

for (const room of [100, 120, 140, 160, 180]) {
  test(`in a ${room} px container the arrow keys never stop on a cut-off item`, async ({
    page,
  }) => {
    await openInContainer(page, room);
    await page.locator(toolbar).getByRole("button", { name: "Bold" }).focus();
    for (const [key, label] of [
      ["ArrowRight", "Italic"],
      ["ArrowRight", "Underline"],
      ["ArrowLeft", "Italic"],
      ["ArrowLeft", "Bold"],
      ["ArrowLeft", "Underline"],
      ["ArrowRight", "Bold"],
    ] as const) {
      await page.keyboard.press(key);
      await expect.poll(() => readFocus(page), key).toEqual({ label, cut: 0 });
    }
  });
}

test("Shift+Tab back onto an item that was scrolled half out of view shows it whole", async ({
  page,
}) => {
  await openInContainer(page, 140);
  await page.locator(toolbar).getByRole("button", { name: "Bold" }).focus();
  await page.keyboard.press("Tab");
  await page.locator("#scroller").evaluate((scroller) => scroller.scrollTo({ left: 24 }));
  await page.keyboard.press("Shift+Tab");
  await expect.poll(() => readFocus(page)).toEqual({ label: "Bold", cut: 0 });
  expect(await scrollLeft(page)).toBe(0);
});

test("a mouse press on a cut-off item presses it without moving the toolbar", async ({ page }) => {
  await openInContainer(page, 140);
  const underline = page.locator(toolbar).getByRole("button", { name: "Underline" });
  const [item, scroller] = [
    await underline.boundingBox(),
    await page.locator("#scroller").boundingBox(),
  ];
  const visible = scroller!.x + scroller!.width - item!.x;
  expect(visible, "Underline starts partly cut off").toBeGreaterThan(8);
  expect(visible).toBeLessThan(item!.width);
  await page.mouse.click(item!.x + visible / 2, item!.y + item!.height / 2);
  await expect(underline).toHaveAttribute("aria-pressed", "true");
  await expect(underline).toBeFocused();
  expect(await scrollLeft(page)).toBe(0);
});
