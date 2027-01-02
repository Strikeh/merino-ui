import { expect, test, type Page } from "@playwright/test";
import { openItem, settled } from "./helpers";

// Intent: the approved plan of Beam. Line ends stay on their elements at any width, in both shapes and
// both directions, lines and light turn upright when the elements stack, nothing travels with less
// motion, Pause holds, and no frame runs out of view. jsdom has no layout, so only a browser shows these.
const root = '[data-slot="beam"]';
const light = '[data-slot="beam-light"][visibility="visible"]';

/** For every line, how far its two ends stand from the edge of the element each should touch. */
function ends(page: Page): Promise<{ lines: number; worst: number }> {
  return page.evaluate(() => {
    let lines = 0;
    let worst = 0;
    for (const beam of document.querySelectorAll('[data-slot="beam"]')) {
      for (const line of beam.querySelectorAll<SVGPathElement>('[data-slot="beam-line"]')) {
        lines++;
        const matrix = line.getScreenCTM()!;
        for (const [name, at] of [
          ["from", 0],
          ["to", line.getTotalLength()],
        ] as const) {
          const point = line.getPointAtLength(at).matrixTransform(matrix);
          const box = beam
            .querySelector(`[data-beam-point="${line.getAttribute(`data-${name}`)!}"]`)!
            .getBoundingClientRect();
          const outside = Math.hypot(
            Math.max(box.left - point.x, 0, point.x - box.right),
            Math.max(box.top - point.y, 0, point.y - box.bottom),
          );
          const inside = Math.max(
            0,
            Math.min(
              point.x - box.left,
              box.right - point.x,
              point.y - box.top,
              box.bottom - point.y,
            ),
          );
          worst = Math.max(worst, outside, inside);
        }
      }
    }
    return { lines, worst };
  });
}

const frames = (page: Page) =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );

for (const direction of ["ltr", "rtl"] as const) {
  test(`curved lines touch their elements from 300 to 700 px, ${direction}`, async ({ page }) => {
    await openItem(page, "beam");
    await page.evaluate((dir) => document.documentElement.setAttribute("dir", dir), direction);
    for (let width = 300; width <= 700; width += 20) {
      await page.locator(root).evaluate((beam, px) => (beam.style.width = `${px}px`), width);
      await frames(page);
      const found = await ends(page);
      expect(found.lines, `${width} px`).toBe(4);
      expect(found.worst, `${width} px`).toBeLessThanOrEqual(1);
    }
  });

  test(`squared lines touch their elements on narrow and wide pages, ${direction}`, async ({
    page,
  }) => {
    await openItem(page, "beam", { example: "request-and-answer" });
    await page.evaluate((dir) => document.documentElement.setAttribute("dir", dir), direction);
    for (let width = 320; width <= 720; width += 40) {
      await page.setViewportSize({ width, height: 800 });
      await frames(page);
      const found = await ends(page);
      expect(found.lines, `${width} px`).toBe(4);
      expect(found.worst, `${width} px`).toBeLessThanOrEqual(1);
    }
  });
}

/** The ways the lines arrive, from the arrows: 0 right, 90 down, 180 left. */
const headings = (page: Page) =>
  page
    .locator('[data-slot="beam-arrow"]')
    .evaluateAll((arrows) =>
      arrows.map((arrow) => Number(/rotate\((-?\d+)\)/.exec(arrow.getAttribute("transform")!)![1])),
    );

test("lines run sideways on a wide screen and downwards on a phone", async ({ page }) => {
  await openItem(page, "beam");
  expect(await headings(page)).toEqual([0, 0, 0, 0]);
  await page.setViewportSize({ width: 360, height: 800 });
  await expect.poll(() => headings(page)).toEqual([90, 90, 90, 90]);
});

test("a light runs, and Pause holds it where it is", async ({ page }) => {
  await openItem(page, "beam");
  await page.locator(light).first().waitFor();
  await page.getByRole("button", { name: "Pause" }).click();
  const held = () =>
    page
      .locator(light)
      .evaluateAll((all) => all.map((each) => each.getAttribute("stroke-dashoffset")));
  const before = await held();
  expect(before.length).toBeGreaterThan(0);
  await page.waitForTimeout(600);
  expect(await held()).toEqual(before);
  await page.getByRole("button", { name: "Play" }).click();
  await expect.poll(held).not.toEqual(before);
});

test("with less motion arrows show the way and no light is drawn", async ({ page }) => {
  await openItem(page, "beam", { motion: "reduced" });
  await settled(page);
  await expect(page.locator('[data-slot="beam-arrow"]').first()).toHaveCSS("opacity", "1");
  await page.waitForTimeout(800);
  await expect(page.locator('[data-slot="beam-light"]')).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Pause" })).toBeHidden();
});

test("no frame runs while the drawing is out of view", async ({ page }) => {
  await page.addInitScript(() => {
    const request = window.requestAnimationFrame.bind(window);
    const counted = window as typeof window & { frames_: number };
    counted.frames_ = 0;
    window.requestAnimationFrame = (callback) => {
      counted.frames_++;
      return request(callback);
    };
  });
  const asked = () => page.evaluate(() => (window as typeof window & { frames_: number }).frames_);
  await openItem(page, "beam");
  await page.locator(light).first().waitFor();
  await page.evaluate(() => {
    const below = document.createElement("div");
    below.style.height = "3000px";
    document.body.append(below);
    window.scrollTo(0, document.body.scrollHeight);
  });
  await page.waitForTimeout(200);
  const before = await asked();
  await page.waitForTimeout(500);
  expect(await asked()).toBe(before);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(asked).toBeGreaterThan(before);
});
