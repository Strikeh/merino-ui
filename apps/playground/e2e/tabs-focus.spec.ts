import { expect, test, type Page } from "@playwright/test";
import { openItem, readFocusInScroller, wrapInScroller } from "./helpers";

// Intent: in a TabsList inside a scroll container, the tab that takes keyboard focus is scrolled
// fully into view; a mouse press, or a list that is already in view, moves nothing. Only a browser
// lays out, scrolls and tells keyboard focus from a press.

const list = '[data-slot="tabs-list"][aria-label="Project sections"]';
const listWithoutMore = '[data-slot="tabs-list"][aria-label="Review stages"]';
const verticalList = '[data-slot="tabs-list"][aria-label="Account sections"]';

const scrollLeft = (page: Page) =>
  page.locator("#scroller").evaluate((scroller) => scroller.scrollLeft);

for (const width of [120, 160, 200, 240]) {
  test(`in a ${width} px container no key stops on a cut-off tab`, async ({ page }) => {
    await openItem(page, "tabs");
    await wrapInScroller(page, list, { width });
    await page.getByRole("tab", { name: "Overview" }).first().focus();
    for (const [key, label] of [
      ["ArrowRight", "Activity"],
      ["ArrowRight", "Members"],
      ["ArrowRight", "Billing"],
      ["ArrowRight", "Overview"],
      ["ArrowLeft", "Billing"],
      ["ArrowLeft", "Members"],
      ["ArrowLeft", "Activity"],
      ["ArrowLeft", "Overview"],
      ["End", "Billing"],
      ["Home", "Overview"],
    ] as const) {
      await page.keyboard.press(key);
      await expect.poll(() => readFocusInScroller(page), key).toEqual({ label, cut: 0 });
    }
  });
}

test("in a 120 px container no key stops on a cut-off tab of a list without More", async ({
  page,
}) => {
  await openItem(page, "tabs");
  await wrapInScroller(page, listWithoutMore, { width: 120 });
  await page.getByRole("tab", { name: "Design" }).focus();
  for (const [key, label] of [
    ["ArrowRight", "Build"],
    ["ArrowRight", "Ship"],
    ["Home", "Design"],
    ["End", "Ship"],
  ] as const) {
    await page.keyboard.press(key);
    await expect.poll(() => readFocusInScroller(page), key).toEqual({ label, cut: 0 });
  }
});

test("a tab between two others is scrolled to with room for its focus ring", async ({ page }) => {
  await openItem(page, "tabs");
  await wrapInScroller(page, list, { width: 120 });
  await page.getByRole("tab", { name: "Overview" }).first().focus();
  for (const label of ["Activity", "Members"]) {
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => readFocusInScroller(page, 4)).toEqual({ label, cut: 0 });
  }
});

test("Shift+Tab back onto a tab that was scrolled half out of view shows it whole", async ({
  page,
}) => {
  await openItem(page, "tabs");
  await wrapInScroller(page, list, { width: 200 });
  await page.getByRole("tab", { name: "Overview" }).first().focus();
  await page.keyboard.press("Tab");
  await page.locator("#scroller").evaluate((scroller) => scroller.scrollTo({ left: 40 }));
  await page.keyboard.press("Shift+Tab");
  await expect.poll(() => readFocusInScroller(page)).toEqual({ label: "Overview", cut: 0 });
});

test("the arrow keys leave the page where it is when a vertical list sticks to its top", async ({
  page,
}) => {
  await openItem(page, "tabs");
  await wrapInScroller(page, verticalList, { height: 200 });
  const scroller = page.locator("#scroller");
  await scroller.evaluate((scroller) => {
    const list = scroller.firstElementChild as HTMLElement;
    list.style.cssText = "position: sticky; top: 0";
    const rest = document.createElement("div");
    rest.style.height = "1000px";
    scroller.append(rest);
  });
  await page.getByRole("tab", { name: "Account" }).focus();
  await scroller.evaluate((scroller) => scroller.scrollTo({ top: 400 }));
  for (const [key, label] of [
    ["ArrowDown", "Security"],
    ["ArrowUp", "Account"],
  ] as const) {
    await page.keyboard.press(key);
    await expect(page.getByRole("tab", { name: label })).toBeFocused();
    expect(await scroller.evaluate((scroller) => scroller.scrollTop), key).toBe(400);
  }
});

test("a mouse press on a cut-off tab selects it without moving the list", async ({ page }) => {
  await openItem(page, "tabs");
  await wrapInScroller(page, list, { width: 200 });
  const members = page.getByRole("tab", { name: "Members" }).first();
  const [tab, scroller] = [
    (await members.boundingBox())!,
    (await page.locator("#scroller").boundingBox())!,
  ];
  const visible = scroller.x + scroller.width - tab.x;
  expect(visible, "Members starts partly cut off").toBeGreaterThan(8);
  expect(visible).toBeLessThan(tab.width);
  await page.mouse.click(tab.x + visible / 2, tab.y + tab.height / 2);
  await expect(members).toHaveAttribute("aria-selected", "true");
  await expect(members).toBeFocused();
  expect(await scrollLeft(page)).toBe(0);
});
