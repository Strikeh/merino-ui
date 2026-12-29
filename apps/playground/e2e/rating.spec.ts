import { expect, test, type Page } from "@playwright/test";
import { openItem, settled } from "./helpers";

// Intent: the user's ask that the stars work from right to left. Half a star is the half a reader of that
// page meets first, so it is on the right there, while the laurels stay bowed around the text.

const turn = async (page: Page, item: string, direction: string) => {
  await openItem(page, item);
  await page.evaluate((dir) => document.documentElement.setAttribute("dir", dir), direction);
  await settled(page);
};

for (const { direction, half } of [
  { direction: "ltr", half: { left: 0, right: 10 } },
  { direction: "rtl", half: { left: 10, right: 0 } },
])
  test(`half a 20 px star is coloured from the start of the line, ${direction}`, async ({
    page,
  }) => {
    await turn(page, "rating-stars", direction);
    const fourth = page
      .getByRole("img", { name: "Rated 3.5 out of 5" })
      .and(page.locator('[data-size="lg"]'))
      .locator('[data-slot="rating-stars-star"]')
      .nth(3);
    const bare = await fourth.evaluate((star) => {
      const box = star.getBoundingClientRect();
      const fill = star.querySelector('[data-slot="rating-stars-fill"]')!.getBoundingClientRect();
      return { left: fill.left - box.left, right: box.right - fill.right };
    });
    expect(bare.left).toBeCloseTo(half.left, 1);
    expect(bare.right).toBeCloseTo(half.right, 1);
  });

for (const direction of ["ltr", "rtl"])
  test(`each laurel stands on its own side of the text and bows around it, ${direction}`, async ({
    page,
  }) => {
    await turn(page, "rating-badge", direction);
    const badges = await page
      .locator('[data-slot="rating-badge"]:has([data-slot="rating-badge-laurel"])')
      .evaluateAll((all) =>
        all.map((badge) => {
          const text = badge
            .querySelector('[data-slot="rating-badge-content"]')!
            .getBoundingClientRect();
          const branch = (side: string) => {
            const drawing = badge.querySelector<SVGSVGElement>(`[data-side="${side}"]`)!;
            const box = drawing.getBoundingClientRect();
            return {
              clear: side === "left" ? box.right <= text.left : box.left >= text.right,
              mirrored: drawing.getScreenCTM()!.a < 0,
            };
          };
          return { left: branch("left"), right: branch("right") };
        }),
      );
    // The demo has six badges, one of them without laurels.
    expect(badges).toEqual(
      Array.from({ length: 5 }, () => ({
        left: { clear: true, mirrored: false },
        right: { clear: true, mirrored: true },
      })),
    );
  });
