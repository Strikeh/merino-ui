import { expect, test } from "@playwright/test";
import { openItem, readOffScreen, viewsOf } from "./helpers";

// Intent: on a phone every page and both arrows of Pagination stand on the screen. What does not fit on
// one line goes on under it, and Next keeps its place while paging, so a finger can stay on it. Only a
// browser lays this out.

test.describe("with a finger", () => {
  test.use({ hasTouch: true });

  for (const width of [320, 360, 390]) {
    test(`at ${width} px every page and both arrows stand on the screen`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const example of viewsOf("pagination")) {
        await openItem(page, "pagination", { example });
        expect(
          await readOffScreen(page, '[data-slot="pagination"] :is(button, a)'),
          example ?? "demo",
        ).toEqual({ pageOverflow: 0, offScreen: [] });
      }
    });
  }

  test("at 320 px Next stays under the finger from the first page to the last", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await openItem(page, "pagination");
    const orders = page.getByRole("navigation", { name: "Orders" });
    const next = orders.getByRole("button", { name: "Next page" });
    await orders.getByRole("button", { name: "Page 1", exact: true }).tap();
    const start = await next.boundingBox();
    for (let target = 2; target <= 20; target++) {
      await next.tap();
      await expect(orders.locator('[aria-current="page"]')).toHaveText(String(target));
      // Next scales while pressed, so its box is itself again only once the press has played out.
      await expect.poll(() => next.boundingBox(), `on page ${target}`).toEqual(start);
    }
  });
});

test("beside a long line of text the pages keep to one line while the row has room for them", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openItem(page, "pagination");
  const orders = page.getByRole("navigation", { name: "Orders" });
  await orders.evaluate((nav) => {
    const row = nav.parentElement!;
    row.style.cssText = "display: flex; width: 480px";
    row.querySelector("span")!.textContent =
      "Showing orders 101 to 125 of 500, sorted by the day they were placed";
  });
  const tops = await orders
    .locator('[data-slot="pagination-page"]')
    .evaluateAll((pages) => pages.map((page) => page.getBoundingClientRect().top));
  expect(new Set(tops).size).toBe(1);
});
