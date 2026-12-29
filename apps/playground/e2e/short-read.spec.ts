import { expect, test, type Page } from "@playwright/test";
import { openItem, settled } from "./helpers";
import { openRightToLeft } from "./right-to-left";

// Intent: Short read hides text and moves what stays, and jsdom has neither layout, hidden=until-found,
// tab order nor animations, so only a browser shows these.
const root = '[data-slot="short-read"]';
const slider = `${root} [data-slot="slider-thumb"] input`;
const link = "crosses almost forty times as much air";

/** Tabs through the page from the slider and names every stop. */
async function tabStops(page: Page): Promise<string[]> {
  await page.locator(slider).focus();
  const reached: string[] = [];
  for (let i = 0; i < 12; i += 1) {
    await page.keyboard.press("Tab");
    const name = await page.evaluate(() => {
      const at = document.activeElement;
      return at && at !== document.body
        ? (at.getAttribute("aria-label") ?? at.textContent.trim())
        : "";
    });
    if (!name) break;
    reached.push(name);
  }
  return reached;
}

test("Tab passes over the links of left-out text", async ({ page }) => {
  await openItem(page, "short-read");
  expect(await tabStops(page)).not.toContain(link);
  await page.locator(slider).press("End");
  await settled(page);
  expect(await tabStops(page)).toContain(link);
});

test("a fragment in the address opens the left-out part it names", async ({ page }) => {
  await openItem(page, "short-read");
  const picture = page.locator("#light-paths");
  await expect(picture).toHaveAttribute("hidden", "until-found");
  await page.evaluate(() => (window.location.hash = "light-paths"));
  await expect(picture).not.toHaveAttribute("hidden");
  await expect(picture).toBeInViewport();
});

/** Everything a reader sees of the text: each part that shows and where it stands, and the marks. */
async function seen(page: Page): Promise<unknown> {
  await settled(page);
  return page.locator(root).evaluate((item) => {
    const top = item.getBoundingClientRect().top;
    return {
      parts: [...item.querySelectorAll("[data-read], h2, h3, li, p")]
        .filter((el) => !el.closest("[data-short-read-off]"))
        .map((el) => {
          const box = el.getBoundingClientRect();
          return [
            el.textContent.trim().slice(0, 30),
            Math.round(box.left),
            Math.round(box.top - top),
          ];
        }),
      marks: [...item.querySelectorAll('[data-slot="short-read-gap"]')].map((mark) =>
        mark.getAttribute("aria-label"),
      ),
      copies: item.querySelector('[data-slot="short-read-layer"]')!.childElementCount,
      moving: item.querySelectorAll("[data-short-read-moving]").length,
    };
  });
}

test("eight quick changes end like a fresh page", async ({ page }) => {
  await openItem(page, "short-read", { motion: "full" });
  await page.locator(slider).focus();
  for (const key of ["End", "Home", "ArrowRight", "ArrowRight", "End", "ArrowLeft", "Home", "End"])
    await page.keyboard.press(key);
  await page.keyboard.press("ArrowLeft");
  const after = await seen(page);

  await openItem(page, "short-read", { motion: "reduced" });
  await page.locator(slider).press("End");
  await settled(page);
  await page.locator(slider).press("ArrowLeft");
  expect(after).toEqual(await seen(page));
});

/** What runs right after a change of time: how many animations move something, and the copies of words. */
async function movement(page: Page) {
  await page.locator(slider).focus();
  await page.keyboard.press("End");
  return page.locator(root).evaluate((item) => ({
    travelling: item
      .getAnimations({ subtree: true })
      .filter((animation) =>
        (animation.effect as KeyframeEffect)
          .getKeyframes()
          .some((frame) => "transform" in frame || "scale" in frame),
      )
      .filter((animation) =>
        (animation.effect as KeyframeEffect).target?.closest(
          '[data-slot="short-read-text"], [data-slot="short-read-layer"], [data-slot="short-read-end"]',
        ),
      ).length,
    copies: item.querySelector('[data-slot="short-read-layer"]')!.childElementCount,
  }));
}

test("words that stay glide to their new place", async ({ page }) => {
  await openItem(page, "short-read", { motion: "full" });
  const { travelling, copies } = await movement(page);
  expect(travelling).toBeGreaterThan(0);
  expect(copies).toBeGreaterThan(0);
});

test("with less motion nothing travels", async ({ page }) => {
  await openItem(page, "short-read", { motion: "reduced" });
  expect(await movement(page)).toEqual({ travelling: 0, copies: 0 });
});

test("the system's less motion holds without a data-motion switch", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openItem(page, "short-read");
  expect(await movement(page)).toEqual({ travelling: 0, copies: 0 });
});

test("a right-to-left page turns the slider, the map and the marks round", async ({ page }) => {
  await openRightToLeft(page, "short-read", "from the start");
  const box = (selector: string) => page.locator(`${root} ${selector}`).first().boundingBox();
  const thumb = page.locator(`${root} [data-slot="slider-thumb"]`);
  const control = (await box('[data-slot="slider-control"]'))!;

  await page.locator(slider).press("Home");
  await settled(page);
  // The least time stands at the right.
  expect((await thumb.boundingBox())!.x).toBeGreaterThan(control.x + control.width * 0.8);
  await page.locator(slider).press("ArrowLeft");
  await expect(page.locator(slider)).toHaveAttribute("aria-valuenow", "1");

  const segments = page.locator(`${root} [data-slot="short-read-map"] > span`);
  expect((await segments.first().boundingBox())!.x).toBeGreaterThan(
    (await segments.last().boundingBox())!.x,
  );
  // A mark after a sentence stands to its left.
  const sentence = (await page.locator(`${root} [data-read="1"]`).first().boundingBox())!;
  const mark = (await box('[data-slot="short-read-gap"]'))!;
  expect(mark.x).toBeLessThan(sentence.x + sentence.width / 2);
});

test("paper gets the whole text and none of the controls", async ({ page }) => {
  await openItem(page, "short-read");
  const figure = page.locator(`${root} figure`);
  await expect(figure).toHaveAttribute("hidden", "until-found");
  await page.emulateMedia({ media: "print" });
  // The browser fires this before it prints; emulating the medium does not.
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(figure).toBeVisible();
  await expect(page.locator(`${root} [data-short-read-off]`)).toHaveCount(0);
  await expect(page.locator(`${root} [data-slot="short-read-bar"]`)).toBeHidden();
  await expect(page.locator(`${root} [data-slot="short-read-end"]`)).toBeHidden();
  await expect(page.locator(`${root} [data-slot="short-read-gap"]`)).toHaveCount(0);
});

test("touch areas of the marks reach 44 px", async ({ browser }) => {
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 360, height: 800 },
  });
  const page = await context.newPage();
  await openItem(page, "short-read");
  const reach = await page
    .locator(`${root} [data-slot="short-read-gap"]`)
    .first()
    .evaluate((mark) => {
      mark.scrollIntoView({ block: "center" });
      const box = mark.getBoundingClientRect();
      const hit = (x: number, y: number) => document.elementFromPoint(x, y) === mark;
      const [cx, cy] = [box.left + box.width / 2, box.top + box.height / 2];
      return [hit(cx - 21, cy), hit(cx + 21, cy), hit(cx, cy - 21), hit(cx, cy + 21)];
    });
  expect(reach).toEqual([true, true, true, true]);
  await context.close();
});

test("the bar stays at the top and the line under it keeps its place", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 420 });
  await openItem(page, "short-read");
  // Room below, so the shorter page can still be scrolled as far as the reader is.
  await page.addStyleTag({ content: "body { padding-bottom: 600px }" });
  await page.locator(slider).focus();
  await page.keyboard.press("End");
  await settled(page);
  const bar = page.locator(`${root} [data-slot="short-read-bar"]`);
  const heading = page.locator(`${root} h3`).last();
  await heading.evaluate((element) => {
    const under = element
      .closest('[data-slot="short-read"]')!
      .querySelector('[data-slot="short-read-bar"]')!
      .getBoundingClientRect().height;
    window.scrollBy(0, element.getBoundingClientRect().top - under - 4);
  });
  const before = (await heading.boundingBox())!.y;
  await page.keyboard.press("Home");
  await settled(page);
  expect((await heading.boundingBox())!.y).toBeCloseTo(before, 0);
  expect((await bar.boundingBox())!.y).toBeCloseTo(0, 0);
});

// A findable part keeps its box, and a screen reader reads an empty box out as an item of its list.
test("a screen reader is not handed the left-out list items", async ({ page }) => {
  await openItem(page, "short-read");
  const items = page.locator(root).getByRole("listitem");
  await expect(items).toHaveCount(1);
  await page.locator(slider).press("End");
  await expect(items).toHaveCount(3);
});
