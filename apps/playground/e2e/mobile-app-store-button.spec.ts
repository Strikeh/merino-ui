import { expect, test, type Page } from "@playwright/test";
import { openItem, settled } from "./helpers";

// Intent (task): "follow Apple's, Google's and Samsung's published badge guidelines (official wording,
// minimum size, clear space, no recolouring of the marks)". Only a browser lays a badge out. The
// numbers are the stores': Apple asks for 40 px of height at least and Google for 28, and both for clear
// space of a quarter of the badge's height.

const views = [undefined, "all-stores", "sizes", "outline", "dark-section", "phone-stack"];
const BADGE = '[data-slot="mobile-app-store-button"]';

/** Each badge's drawn height, and how far the nearest badge or line of text stands from it. */
const readBadges = (page: Page) =>
  page.evaluate((selector) => {
    const badges = [...document.querySelectorAll(selector)];
    const texts = [...document.querySelectorAll("h3, p")];
    return badges.map((badge) => {
      const drawn = badge.querySelector("svg")!.getBoundingClientRect();
      const gaps = [...badges, ...texts]
        .filter((other) => other !== badge)
        .map((other) => {
          const box = other.getBoundingClientRect();
          const aside = Math.max(box.left - drawn.right, drawn.left - box.right);
          const above = Math.max(box.top - drawn.bottom, drawn.top - box.bottom);
          return Math.max(aside, above);
        });
      return { height: drawn.height, clear: Math.min(...gaps) };
    });
  }, BADGE);

for (const hasTouch of [false, true]) {
  test.describe(hasTouch ? "on a 360 px phone" : "on a 1280 px desktop", () => {
    test.use({ hasTouch, viewport: { width: hasTouch ? 360 : 1280, height: 900 } });

    for (const example of views) {
      test(`${example ?? "the demo"} keeps the stores' smallest size and clear space`, async ({
        page,
      }) => {
        await openItem(page, "mobile-app-store-button", { example });
        await settled(page);
        const badges = await readBadges(page);
        expect(badges.length).toBeGreaterThan(0);
        for (const { height, clear } of badges) {
          expect(height).toBeGreaterThanOrEqual(40);
          expect(clear).toBeGreaterThanOrEqual(height / 4);
        }
      });
    }
  });
}

test("a right-to-left page turns the row round and leaves each badge as its store draws it", async ({
  page,
}) => {
  await openItem(page, "mobile-app-store-button", { example: "all-stores" });
  await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
  await settled(page);
  const badges = await page.evaluate(
    (selector) =>
      [...document.querySelectorAll<HTMLElement>(selector)]
        .map((badge) => {
          const { left } = badge.getBoundingClientRect();
          // Negative when a mirror lies anywhere between the drawing and the screen.
          const across = badge.querySelector("svg")!.getScreenCTM()!.a;
          return { store: badge.dataset["store"], left, readsRight: across > 0 };
        })
        .sort((a, b) => a.left - b.left)
        .map(({ store, readsRight }) => ({ store, readsRight })),
    BADGE,
  );
  expect(badges).toEqual([
    { store: "galaxy-store", readsRight: true },
    { store: "google-play", readsRight: true },
    { store: "app-store", readsRight: true },
  ]);
});
