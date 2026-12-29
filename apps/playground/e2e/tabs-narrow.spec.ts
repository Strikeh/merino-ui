import { expect, test, type Page } from "@playwright/test";
import { openItem, wrapInScroller } from "./helpers";

// Intent: in a container narrower than its tabs, the More button never covers the selected tab, whose
// label ends in an ellipsis instead, and the frame of a list reaches around every tab. Only a browser
// lays this out.

const moreList = '[data-slot="tabs-bar"][data-variant="pill"]';
const pillList = '[data-slot="tabs-list"][aria-label="Review stages"]';
const lineList = '[data-slot="tabs-list"][aria-label="Account sections"]';

const holdMoreListAt = (page: Page, width: number) =>
  page.locator(moreList).evaluate((bar, width) => {
    const holder = bar.closest<HTMLElement>('[data-slot="tabs"]')!.parentElement!;
    holder.style.width = `${width}px`;
  }, width);

/** Where the selected tab, the More button and the frame around both stand, in whole pixels. */
const readMoreList = (page: Page) =>
  page.locator(moreList).evaluate((bar) => {
    const box = (slot: string) =>
      bar.querySelector(`[data-slot="${slot}"]`)!.getBoundingClientRect();
    const [tab, more, frame] = [box("tabs-tab"), box("tabs-more"), bar.getBoundingClientRect()];
    const end = document.elementFromPoint(tab.right - 6, tab.top + tab.height / 2);
    return {
      covered: Math.round(Math.max(0, tab.right - more.left)),
      morePastFrame: Math.round(Math.max(0, more.right - frame.right)),
      frame: Math.round(frame.width),
      pressAtTabEnd: end?.closest("[data-slot^='tabs-tab'][role], [data-slot='tabs-more']")
        ?.textContent,
    };
  });

for (const width of [160, 140, 120]) {
  for (const label of ["Overview", "Audit log"]) {
    test(`at ${width} px More leaves the selected ${label} tab uncovered`, async ({ page }) => {
      await openItem(page, "tabs");
      await holdMoreListAt(page, width);
      const bar = page.locator(moreList);
      if (label !== "Overview") {
        await bar.getByRole("button", { name: "More 4" }).click();
        await page.getByRole("menuitem", { name: label }).click();
        await expect(page.getByRole("menu")).toHaveCount(0);
      }
      await expect(bar.getByRole("tab")).toHaveText([label]);
      await expect
        .poll(() => readMoreList(page))
        .toEqual({ covered: 0, morePastFrame: 0, frame: width, pressAtTabEnd: label });
      // The name is whole for a screen reader, whatever part of it is drawn.
      await expect(bar.getByRole("tab", { name: label, exact: true })).toHaveCount(1);
    });
  }
}

test("the shortened label is whole again once there is room beside More", async ({ page }) => {
  await openItem(page, "tabs");
  const tabs = page.locator(moreList).getByRole("tab");
  const wide = await tabs.first().evaluate((tab) => tab.getBoundingClientRect().width);
  const width = () => tabs.first().evaluate((tab) => tab.getBoundingClientRect().width);
  await holdMoreListAt(page, 140);
  await expect(tabs).toHaveText(["Overview"]);
  await expect.poll(width).toBeLessThan(wide - 20);
  await holdMoreListAt(page, 200);
  await expect.poll(width).toBe(wide);
  await expect(tabs).toHaveText(["Overview"]);
  await holdMoreListAt(page, 288);
  await expect(tabs).toHaveText(["Overview", "Activity"]);
});

/** How far a list's end edge lies past its last tab's, after its scroll container is scrolled to the end. */
const readFrameEnd = (page: Page, list: string) =>
  page.locator(list).evaluate((list) => {
    list.parentElement!.scrollTo({ left: 10_000 });
    const last = [...list.querySelectorAll('[role="tab"]')].at(-1)!.getBoundingClientRect();
    return Math.round(list.getBoundingClientRect().right - last.right);
  });

test("a pill list's frame closes after its last tab in a scroll container", async ({ page }) => {
  await openItem(page, "tabs");
  await wrapInScroller(page, pillList, { width: 120 });
  // 2 px padding and a 1 px border.
  expect(await readFrameEnd(page, pillList)).toBe(3);
  await page.locator("#scroller").evaluate((scroller) => (scroller.style.width = "480px"));
  expect(await readFrameEnd(page, pillList), "with room to spare").toBe(3);
});

test("a line list's line runs under its last tab, and across a container with room", async ({
  page,
}) => {
  await openItem(page, "tabs", { example: "keep-mounted" });
  await wrapInScroller(page, lineList, { width: 120 });
  const { need, room } = await page.locator("#scroller").evaluate((scroller) => ({
    need: scroller.scrollWidth,
    room: scroller.clientWidth,
  }));
  expect(need, "the tabs are wider than the container").toBeGreaterThan(room);
  expect(await readFrameEnd(page, lineList)).toBe(0);
  await page.locator("#scroller").evaluate((scroller) => (scroller.style.width = "480px"));
  const list = await page.locator(lineList).boundingBox();
  expect(list!.width).toBe(480);
});

test("a pill list that scrolls itself still keeps to its container", async ({ page }) => {
  await openItem(page, "tabs");
  await page.locator(pillList).evaluate((list) => {
    list.parentElement!.style.width = "120px";
    list.style.cssText = "max-width: 100%; overflow-x: auto";
  });
  const list = await page.locator(pillList).boundingBox();
  expect(list!.width).toBe(120);
});
