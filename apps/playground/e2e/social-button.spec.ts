import { expect, test } from "@playwright/test";
import { openItem } from "./helpers";

// Intent: each provider publishes the colours and proportions of its own sign-in button, and a person's
// theme must not change them. Only a browser computes the theme switches and the sizes, so this runs in
// Chromium on the demo, which shows every provider outlined and filled. GitHub, X and Dribbble publish no
// button, so nothing is stated about theirs.

type Colours = [fill: string, words: string, edge: string | null];

const published: Record<"light" | "dark", Record<string, { outline: Colours; filled: Colours }>> = {
  light: {
    google: {
      outline: ["rgb(255, 255, 255)", "rgb(31, 31, 31)", "rgb(116, 119, 117)"],
      filled: ["rgb(19, 19, 20)", "rgb(227, 227, 227)", "rgb(142, 145, 143)"],
    },
    apple: {
      outline: ["rgb(255, 255, 255)", "rgb(0, 0, 0)", "rgb(0, 0, 0)"],
      filled: ["rgb(0, 0, 0)", "rgb(255, 255, 255)", null],
    },
    microsoft: {
      outline: ["rgb(255, 255, 255)", "rgb(94, 94, 94)", "rgb(140, 140, 140)"],
      filled: ["rgb(47, 47, 47)", "rgb(255, 255, 255)", null],
    },
  },
  dark: {
    google: {
      outline: ["rgb(19, 19, 20)", "rgb(227, 227, 227)", "rgb(142, 145, 143)"],
      filled: ["rgb(255, 255, 255)", "rgb(31, 31, 31)", "rgb(116, 119, 117)"],
    },
    apple: {
      outline: ["rgb(255, 255, 255)", "rgb(0, 0, 0)", null],
      filled: ["rgb(255, 255, 255)", "rgb(0, 0, 0)", null],
    },
    microsoft: {
      outline: ["rgb(47, 47, 47)", "rgb(255, 255, 255)", null],
      filled: ["rgb(255, 255, 255)", "rgb(94, 94, 94)", "rgb(140, 140, 140)"],
    },
  },
};

for (const theme of ["light", "dark"] as const)
  test(`Google, Apple and Microsoft keep their published colours on a ${theme} page with an accent`, async ({
    page,
  }) => {
    await openItem(page, "social-button", { theme, accent: "rose" });
    const drawn: Record<string, Record<string, Colours>> = {};
    for (const provider of Object.keys(published[theme])) {
      drawn[provider] = {};
      for (const variant of ["outline", "filled"])
        drawn[provider][variant] = await page
          .locator(`[data-provider="${provider}"][data-variant="${variant}"]`)
          .first()
          .evaluate((button): Colours => {
            const { backgroundColor, color, borderTopColor } = getComputedStyle(button);
            const none = borderTopColor === "rgba(0, 0, 0, 0)";
            return [backgroundColor, color, none ? null : borderTopColor];
          });
    }
    expect(drawn).toEqual(published[theme]);
  });

// Intent: Apple asks for a label at 43% of the button's height, a right margin of at least 8% of its
// width, at least 140 by 30 px, and a square button for the logo alone; Facebook for a logo at least 16 px
// wide. The densest theme is the hardest case, and a finger needs 44 px.
for (const pointer of ["fine", "coarse"] as const)
  test.describe(`with a ${pointer} pointer`, () => {
    test.use({ hasTouch: pointer === "coarse" });

    test("every size keeps the providers' proportions", async ({ page }) => {
      await openItem(page, "social-button", { density: "compact" });
      const buttons = await page.locator('[data-slot="social-button"]').evaluateAll((all) =>
        all.map((button) => {
          const box = button.getBoundingClientRect();
          const mark = button.querySelector('[data-slot="social-button-mark"]')!;
          const label = button.querySelector('[data-slot="button-label"]')!.getBoundingClientRect();
          return {
            name: button.getAttribute("aria-label") ?? button.textContent,
            markAlone: button.textContent === "",
            width: box.width,
            height: box.height,
            type: parseFloat(getComputedStyle(button).fontSize) / box.height,
            margin: (box.right - label.right) / box.width,
            mark: mark.getBoundingClientRect().width,
          };
        }),
      );
      expect(buttons.length).toBeGreaterThan(0);
      expect(buttons.some((button) => button.markAlone)).toBe(true);
      for (const { name, markAlone, width, height, type, margin, mark } of buttons) {
        expect(height, name).toBeGreaterThanOrEqual(pointer === "coarse" ? 44 : 30);
        expect(mark, name).toBeGreaterThanOrEqual(16);
        if (markAlone) {
          expect(width, name).toBe(height);
          continue;
        }
        expect(width, name).toBeGreaterThanOrEqual(140);
        expect(type, name).toBeCloseTo(0.43, 2);
        expect(margin, name).toBeGreaterThanOrEqual(0.08);
      }
    });
  });

// Intent: a sign-in page is read on small phones too, where the longest phrase in finger size must stay
// inside its button. The roomiest theme has the largest words, and a card leaves them the least width.
test.describe("on a 320 px phone", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 700 } });

  test("every phrase stays inside its button, in a narrow card too, and the page does not scroll sideways", async ({
    page,
  }) => {
    await openItem(page, "social-button", { density: "comfortable" });
    for (const room of ["100%", "240px"]) {
      const outside = await page.locator('[data-slot="social-button"]').evaluateAll(
        (all, width) =>
          all
            .filter((button) => {
              button.parentElement!.style.width = width;
              const box = button.getBoundingClientRect();
              const label = button
                .querySelector('[data-slot="button-label"]')!
                .getBoundingClientRect();
              return (
                label.left < box.left + 4 ||
                label.right > box.right - 4 ||
                label.top < box.top ||
                label.bottom > box.bottom
              );
            })
            .map((button) => button.getAttribute("data-provider")),
        room,
      );
      expect(outside, `with ${room} of room`).toEqual([]);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
      ).toBeLessThanOrEqual(0);
    }
  });
});
