import { expect, type Locator, type Page } from "@playwright/test";
import { openItem } from "./helpers";

/** When the page says dir="rtl": in the HTML it is served with, or only after the item is drawn. */
export const moments = ["from the start", "later"] as const;

/** Opens an item on a page that says dir="rtl" and nothing else. */
export async function openRightToLeft(
  page: Page,
  item: string,
  moment: (typeof moments)[number],
  motion: "reduced" | "full" = "reduced",
): Promise<void> {
  if (moment === "from the start")
    await page.route(
      (url) => url.pathname === "/",
      async (route) => {
        const response = await route.fetch();
        const html = await response.text();
        await route.fulfill({ response, body: html.replace("<html", '<html dir="rtl"') });
      },
    );
  await openItem(page, item, { motion });
  if (moment === "later") await page.evaluate(() => (document.documentElement.dir = "rtl"));
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
}

export async function middleOf(element: Locator): Promise<{ x: number; y: number }> {
  const box = (await element.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Holds the animation that brings an element in at its first frame, and says how far to the right of its place that is. */
export async function comesInFrom(element: Locator): Promise<number> {
  return element.evaluate((moving) => {
    const animations = moving.getAnimations();
    if (animations.length === 0) throw new Error("Nothing brings this element in.");
    for (const animation of animations) {
      animation.pause();
      animation.currentTime = 0;
    }
    const first = moving.getBoundingClientRect().left;
    for (const animation of animations) animation.finish();
    return first - moving.getBoundingClientRect().left;
  });
}

/** The way the tip of an icon's chevron points as drawn, whatever turned it. A line beside it is left out. */
export async function pointsTo(icon: Locator): Promise<"left" | "right" | "up" | "down"> {
  return icon.evaluate((svg) => {
    const drawn = svg.querySelector("path")!;
    const chevron = drawn.cloneNode() as SVGPathElement;
    chevron.setAttribute("d", drawn.getAttribute("d")!.split(/(?=M)/).pop()!);
    const place = drawn.getScreenCTM()!;
    const at = (share: number) =>
      chevron.getPointAtLength(share * chevron.getTotalLength()).matrixTransform(place);
    const [start, tip, end] = [at(0), at(0.5), at(1)];
    const x = tip.x - (start.x + end.x) / 2;
    const y = tip.y - (start.y + end.y) / 2;
    if (Math.abs(x) > Math.abs(y)) return x < 0 ? "left" : "right";
    return y < 0 ? "up" : "down";
  });
}

/** Pages with a left-to-right layout that Tailwind's rtl: matches in the playground's build all the same. */
export const leftToRightAllTheSame = {
  "a left-to-right part of a right-to-left page": () => {
    document.documentElement.dir = "rtl";
    document.body.dir = "ltr";
  },
  "a page in Hebrew without dir": () => {
    document.documentElement.lang = "he";
  },
};

/** Presses Arrow Right and Arrow Left on `from`, and expects focus on the neighbour each one points at. */
export async function arrowsPoint(
  page: Page,
  { from, right, left }: { from: Locator; right: Locator; left: Locator },
): Promise<void> {
  const start = await middleOf(from);
  expect((await middleOf(right)).x).toBeGreaterThan(start.x);
  expect((await middleOf(left)).x).toBeLessThan(start.x);
  await from.focus();
  await page.keyboard.press("ArrowRight");
  await expect(right).toBeFocused();
  await from.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(left).toBeFocused();
}

/**
 * Presses End and Home in a field too narrow for a long Hebrew text, and expects the caret there and that end
 * of the text in view. The end lies to the left, which scrollLeft counts below 0.
 */
export async function endAndHomeShowTheText(input: Locator): Promise<void> {
  await input.evaluate((field) => (field.style.maxWidth = "120px"));
  await input.fill("זהו משפט ארוך שאינו נכנס כולו בשדה הצר הזה");
  const stands = () =>
    input.evaluate((field: HTMLInputElement) => ({
      caret: field.selectionStart,
      hiddenAfterTheEnd: field.scrollWidth - field.clientWidth + field.scrollLeft,
      hiddenBeforeTheStart: -field.scrollLeft,
    }));
  await input.press("End");
  const atEnd = await stands();
  expect(atEnd.caret).toBe(42);
  // The widths are whole pixels and the place it scrolls to is not, so up to one can be left.
  expect(atEnd.hiddenAfterTheEnd).toBeLessThanOrEqual(1);
  expect(atEnd.hiddenBeforeTheStart).toBeGreaterThan(100);
  await input.press("Home");
  const atStart = await stands();
  expect(atStart.caret).toBe(0);
  expect(atStart.hiddenBeforeTheStart).toBeCloseTo(0);
}
