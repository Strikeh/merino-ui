import { expect, test, type Page } from "@playwright/test";
import { alphaOf } from "./glass-helpers";
import { openItem, settled } from "./helpers";

// Intent: the ring shows the real share of a panel whose content loads, leaves or reflows, and the button
// leaves once nothing scrolls, all without the reader scrolling again. The unit tests fake the layout,
// so only a browser shows that a panel of fixed height hears about its content.
const panel = (page: Page) => page.getByRole("region", { name: "Release notes", exact: true });
const button = (page: Page) => panel(page).locator('[data-slot="back-to-top"]');
const ring = (page: Page) =>
  panel(page)
    .locator('[data-slot="back-to-top-fill"]')
    .evaluate((el) => Number.parseFloat((el as SVGElement).style.strokeDasharray));
const scrolled = (page: Page) => panel(page).evaluate((el) => el.scrollTop);

/** Swaps the release notes for one block, so a test can state in pixels how far the panel scrolls. */
async function setRange(page: Page, range: number) {
  await panel(page).evaluate((scroller, range) => {
    const content = scroller.firstElementChild!;
    let block = content.querySelector<HTMLElement>("#block");
    if (!block) {
      block = document.createElement("div");
      block.id = "block";
      content.replaceChildren(block);
    }
    block.style.height = "2000px";
    const spare = scroller.scrollHeight - scroller.clientHeight - range;
    block.style.height = `${2000 - spare}px`;
  }, range);
}

test.beforeEach(async ({ page }) => {
  await openItem(page, "back-to-top");
  await setRange(page, 1000);
  await panel(page).evaluate((el) => el.scrollTo({ top: 400, behavior: "instant" }));
  await expect.poll(() => ring(page)).toBeCloseTo(40, 1);
});

test("the ring falls when content loads below and rises when it leaves", async ({ page }) => {
  await setRange(page, 2000);
  await expect.poll(() => ring(page)).toBeCloseTo(20, 1);
  await setRange(page, 500);
  await expect.poll(() => ring(page)).toBeCloseTo(80, 1);
  expect(await scrolled(page)).toBe(400);
  await expect(button(page)).toHaveAttribute("data-state", "shown");
});

test("the ring follows a section added straight to the panel", async ({ page }) => {
  await panel(page).evaluate((scroller) => {
    const section = document.createElement("section");
    section.style.height = "1000px";
    scroller.append(section);
  });
  await expect.poll(() => ring(page)).toBeCloseTo(20, 1);
  expect(await scrolled(page)).toBe(400);
});

test("the button leaves when the content shrinks until nothing scrolls", async ({ page }) => {
  await expect(button(page)).toBeVisible();
  await setRange(page, -100);
  await expect(button(page)).toBeHidden();
  await expect(button(page)).toHaveAttribute("inert", "");
  expect(await ring(page)).toBe(0);
});

// Intent: what covers content on a solid page covers it on glass too (docs/tokens.md, Glass).
test("hides the page behind itself on glass", async ({ page }) => {
  await page.goto("/?item=back-to-top&bare=1&motion=reduced&surface=glass&theme=dark&pane=1");
  await page.waitForSelector("html[data-ready]");
  // The surface fades in, and a half-faded fill still reads as opaque.
  await settled(page);
  await panel(page).evaluate((el) => el.scrollTo({ top: 400, behavior: "instant" }));
  await expect(button(page)).toBeVisible();
  await expect.poll(() => alphaOf(button(page))).toBeGreaterThanOrEqual(0.9);
});
