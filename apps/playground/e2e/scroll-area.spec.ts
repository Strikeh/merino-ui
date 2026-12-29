import { expect, test, type Page } from "@playwright/test";
import { dragFinger, openItem, wrapInScroller } from "./helpers";

// Intent: a scroll area never holds the page. A finger or a wheel moving in a direction the area
// cannot scroll moves what is around it, and one it can scroll stays inside, also at its end.

test.use({ viewport: { width: 375, height: 760 }, hasTouch: true, isMobile: true });

const viewportOf = (page: Page, orientation: "horizontal" | "vertical") =>
  page
    .locator(`[data-slot="scroll-area"][data-orientation="${orientation}"]`)
    .first()
    .locator('[data-slot="scroll-area-viewport"]');

const pageScroll = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

/** Opens an item low on a page that has room to scroll. */
async function openOnLongPage(page: Page, id: string): Promise<void> {
  await openItem(page, id);
  await page.evaluate(() => (document.body.style.padding = "300px 0 3000px"));
}

async function centreOf(page: Page, orientation: "horizontal" | "vertical") {
  const box = (await viewportOf(page, orientation).boundingBox())!;
  return [box.x + box.width / 2, box.y + box.height / 2] as [x: number, y: number];
}

for (const id of ["code-block", "scroll-area"]) {
  test(`a wheel and a finger moving up over a sideways area scroll the page: ${id}`, async ({
    page,
  }) => {
    await openOnLongPage(page, id);
    await expect(viewportOf(page, "horizontal")).toHaveAttribute("data-has-overflow-x", "");
    await page.mouse.move(...(await centreOf(page, "horizontal")));
    await page.mouse.wheel(0, 60);
    await expect.poll(() => pageScroll(page)).toBe(60);
    const [x, y] = await centreOf(page, "horizontal");
    await dragFinger(page, [x, y], [x, y - 200]);
    await expect.poll(() => pageScroll(page)).toBeGreaterThan(200);
  });
}

test("a finger moving sideways over long code scrolls the code and not the page", async ({
  page,
}) => {
  await openOnLongPage(page, "code-block");
  const code = viewportOf(page, "horizontal");
  const [x, y] = await centreOf(page, "horizontal");
  await dragFinger(page, [x + 60, y], [x - 60, y]);
  await expect.poll(() => code.evaluate((element) => element.scrollLeft)).toBeGreaterThan(30);
  expect(await pageScroll(page)).toBe(0);
});

test("a wheel and a finger over a vertical area whose content fits scroll the page", async ({
  page,
}) => {
  await openOnLongPage(page, "scroll-area");
  const list = viewportOf(page, "vertical");
  await expect(list).toHaveAttribute("data-has-overflow-y", "");
  await list.evaluate((element) => (element.parentElement!.style.height = "auto"));
  await expect(list).not.toHaveAttribute("data-has-overflow-y", "");
  await page.mouse.move(...(await centreOf(page, "vertical")));
  await page.mouse.wheel(0, 60);
  await expect.poll(() => pageScroll(page)).toBe(60);
  const [x, y] = await centreOf(page, "vertical");
  await dragFinger(page, [x, y], [x, y - 200]);
  await expect.poll(() => pageScroll(page)).toBeGreaterThan(200);
});

// In both tests below the wheel turns on past the end and then back. The area answering the turn back
// shows that the first turn is over, so what is around the area had its chance to move.
test("a list scrolled to its end does not pass the wheel on to the page", async ({ page }) => {
  await openOnLongPage(page, "scroll-area");
  const list = viewportOf(page, "vertical");
  const end = await list.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
    return element.scrollTop;
  });
  await page.mouse.move(...(await centreOf(page, "vertical")));
  await page.mouse.wheel(0, 60);
  await page.mouse.wheel(0, -40);
  await expect.poll(() => list.evaluate((element) => element.scrollTop)).toBe(end - 40);
  expect(await pageScroll(page)).toBe(0);
});

test("a row scrolled to its end does not pass the wheel on to a scroller around it", async ({
  page,
}) => {
  await openOnLongPage(page, "scroll-area");
  const area = '[data-slot="scroll-area"][data-orientation="horizontal"]';
  await wrapInScroller(page, area, { width: 240 });
  await page.locator(area).evaluate((element) => (element.style.width = "320px"));
  const row = viewportOf(page, "horizontal");
  const end = await row.evaluate((element) => {
    element.scrollLeft = element.scrollWidth;
    return element.scrollLeft;
  });
  const box = (await page.locator("#scroller").boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(60, 0);
  await page.mouse.wheel(-40, 0);
  await expect.poll(() => row.evaluate((element) => element.scrollLeft)).toBe(end - 40);
  expect(await page.locator("#scroller").evaluate((element) => element.scrollLeft)).toBe(0);
});
