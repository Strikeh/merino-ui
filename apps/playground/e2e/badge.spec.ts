import { expect, test } from "@playwright/test";
import { openItem, settled, themes } from "./helpers";

// Intent: the captain's ask for badge variants and counters on buttons, as approved in the badge
// plan: a button's count is a 20 px round pill, and the soft Neutral badge shows on both themes.

test("a Button's count is 20 px high, and round with one digit", async ({ page }) => {
  await openItem(page, "button");
  await settled(page);
  const oneDigit = page.getByRole("button", { name: /3$/ }).locator('[data-slot="button-count"]');
  const box = await oneDigit.boundingBox();
  expect({ width: box?.width, height: box?.height }).toEqual({ width: 20, height: 20 });
});

for (const theme of themes) {
  test(`the soft Neutral badge has a fill of its own on the ${theme} page`, async ({ page }) => {
    await openItem(page, "badge", { theme });
    await settled(page);
    const badge = page.locator('[data-slot="badge"][data-tone="neutral"][data-variant="subtle"]');
    // Painting a pixel turns whatever colour space the browser reports into sRGB bytes.
    const ratio = await badge.first().evaluate((element) => {
      const context = document
        .createElement("canvas")
        .getContext("2d", { willReadFrequently: true })!;
      const luminance = (colour: string) => {
        context.fillStyle = colour;
        context.fillRect(0, 0, 1, 1);
        const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data]
          .slice(0, 3)
          .map((byte) => byte / 255)
          .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [
          number,
          number,
          number,
        ];
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const fill = luminance(getComputedStyle(element).backgroundColor);
      const page = luminance(getComputedStyle(document.body).backgroundColor);
      return (Math.max(fill, page) + 0.05) / (Math.min(fill, page) + 0.05);
    });
    // The sunken surface it used to take reads 1.03 on the light page and 1.00 on the dark one.
    expect(ratio).toBeGreaterThanOrEqual(1.05);
  });
}
