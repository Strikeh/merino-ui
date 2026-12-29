import { expect, test, type Locator, type Page } from "@playwright/test";
import { openItem } from "./helpers";

// Intent: the request that a scrollbar nothing can avoid is a fine one, in every component. The
// foundation draws it on whatever carries a data-slot; an app opts the rest of its page in with
// data-scrollbars="fine", as Studio does on <html>.

// Playwright starts headless Chromium with every scrollbar hidden; without that flag it draws them
// 15 px wide, as a Windows or Linux browser does.
test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

const pageBar = (page: Page) =>
  page.evaluate(() => window.innerWidth - document.documentElement.clientWidth);

/** The height a standing sideways scrollbar takes from an element, in px. */
const sidewaysBar = (target: Locator) =>
  target.evaluate((el: HTMLElement) => {
    const { borderTopWidth, borderBottomWidth } = getComputedStyle(el);
    return (
      el.offsetHeight - el.clientHeight - parseFloat(borderTopWidth) - parseFloat(borderBottomWidth)
    );
  });

/** Opens Table in a window too narrow for its first table, which then scrolls sideways. */
async function openWideTable(page: Page) {
  await openItem(page, "table");
  const table = page.locator('[data-slot="table"]').first();
  await expect
    .poll(() => table.evaluate((el) => el.scrollWidth - el.clientWidth))
    .toBeGreaterThan(0);
  return table;
}

test("a component's scrollbar is 10 px in an app that styles none of its own", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 300 });
  const table = await openWideTable(page);
  expect(await pageBar(page)).toBe(10);

  await page.evaluate(() => document.documentElement.removeAttribute("data-scrollbars"));
  // The app's own page is the app's to style.
  expect(await pageBar(page)).toBe(15);
  expect(await sidewaysBar(table)).toBe(10);
});

test("Scroll area's thumb is as thin as the native one and thickens under the pointer", async ({
  page,
}) => {
  await openItem(page, "scroll-area");
  const area = page.locator('[data-slot="scroll-area"]').first();
  const bar = area.locator('[data-slot="scroll-area-scrollbar"]');
  const width = async () =>
    (await area.locator('[data-slot="scroll-area-thumb"]').boundingBox())!.width;
  await area.hover();
  await expect(bar).toHaveCSS("opacity", "1");
  expect(await width()).toBe(4);
  await bar.hover();
  await expect.poll(width).toBe(6);
});

test("Scroll area draws no bar while its content fits", async ({ page }) => {
  await openItem(page, "scroll-area");
  const area = page.locator('[data-slot="scroll-area"]').first();
  const bar = area.locator('[data-slot="scroll-area-scrollbar"]');
  await area.hover();
  await expect(bar).toBeVisible();
  await area.evaluate((el) => (el.style.height = "auto"));
  await expect(bar).toBeHidden();
});

test.describe("on a touch screen", () => {
  test.use({ viewport: { width: 320, height: 760 }, hasTouch: true, isMobile: true });

  test("a scrolling component gives no room to a scrollbar", async ({ page }) => {
    expect(await sidewaysBar(await openWideTable(page))).toBe(0);
  });
});
