import { expect, test, type Locator, type Page } from "@playwright/test";
import { openItem, settled } from "./helpers";

// Intent: a met rule shows one whole check inside its circle, whichever way the page runs. The short
// stroke ends where the long one starts, near 7 px from the circle's left edge, and neither leaves the
// 16 px circle. Only a browser lays the strokes out, so jsdom cannot see them come apart.
for (const direction of ["ltr", "rtl"])
  test(`a met rule's check is whole on a ${direction} page`, async ({ page }) => {
    await openItem(page, "password-field");
    await page.evaluate((dir) => document.documentElement.setAttribute("dir", dir), direction);
    await page.getByLabel("New password").first().fill("Sunflowerfield7!");
    const marks = page
      .locator('[data-slot="password-field"]')
      .first()
      .locator('[data-slot="password-field-rule-mark"][data-state="on"]');
    await expect(marks).toHaveCount(4);
    await settled(page);

    const strokes = await marks.evaluateAll((circles) =>
      circles.map((circle) => {
        const edge = circle.getBoundingClientRect().left;
        return [...circle.querySelectorAll("[data-state]")].map((stroke) => {
          const { left, right } = stroke.getBoundingClientRect();
          return [Math.round(left - edge), Math.round(right - edge)];
        });
      }),
    );
    const whole = [
      [3, 7],
      [6, 14],
    ];
    expect(strokes).toEqual([whole, whole, whole, whole]);
  });

/**
 * The places between the letters of a field, as a hit test finds them from its left edge to its right one,
 * and how far the outermost letters stand from those edges.
 */
async function readAcross(
  input: Locator,
): Promise<{ places: number[]; fromLeft: number; fromRight: number }> {
  return input.evaluate((field) => {
    const { left, right, top, bottom } = field.getBoundingClientRect();
    const places: number[] = [];
    const turns: number[] = [];
    for (let x = left + 1; x < right; x += 1) {
      const place = document.caretPositionFromPoint(x, (top + bottom) / 2);
      if (place?.offsetNode !== field || places.at(-1) === place.offset) continue;
      if (places.length > 0) turns.push(x);
      places.push(place.offset);
    }
    return { places, fromLeft: turns[0]! - left, fromRight: right - turns.at(-1)! };
  });
}

async function openShown(page: Page, direction: string): Promise<Locator> {
  await openItem(page, "password-field");
  await page.evaluate((dir) => document.documentElement.setAttribute("dir", dir), direction);
  return page.getByLabel("New password").first();
}

// Intent: a password that shows is read, and copied by eye, in the order it was typed, whichever way the
// page runs. A browser moves a symbol at either end to the other one when the field takes the direction of
// the page, and jsdom draws nothing, so only a browser shows it.
for (const direction of ["ltr", "rtl"])
  test.describe(`a shown password on a ${direction} page`, () => {
    for (const { password, places } of [
      { password: "Sun7!", places: [0, 1, 2, 3, 4, 5] },
      { password: "!Sun7", places: [0, 1, 2, 3, 4, 5] },
      { password: "12#34!", places: [0, 1, 2, 3, 4, 5, 6] },
      { password: "!שמש", places: [4, 3, 2, 1, 0] },
      { password: "שמש!", places: [4, 3, 2, 1, 0] },
    ])
      test(`reads ${password} in the order it was typed`, async ({ page }) => {
        const input = await openShown(page, direction);
        await input.fill("");
        await input.pressSequentially(password);
        await expect(input).toHaveValue(password);
        expect((await readAcross(input)).places).toEqual(places);
      });

    for (const password of ["Sunflowerfield7!", "שמשבשדהפרחים7!"])
      test(`keeps ${password} under its label, clear of the end buttons`, async ({ page }) => {
        const input = await openShown(page, direction);
        await input.fill(password);
        const { fromLeft, fromRight } = await readAcross(input);
        expect(direction === "ltr" ? fromLeft : fromRight).toBeLessThan(24);

        // A password longer than the field is cut off at its padding, so that has to hold the buttons.
        const clearance = await input.evaluate((field, buttonsOnRight) => {
          const box = field.getBoundingClientRect();
          const buttons = field
            .parentElement!.querySelector('[data-slot="password-field-actions"]')!
            .getBoundingClientRect();
          const { paddingLeft, paddingRight } = getComputedStyle(field);
          return buttonsOnRight
            ? buttons.left - (box.right - parseFloat(paddingRight))
            : box.left + parseFloat(paddingLeft) - buttons.right;
        }, direction === "ltr");
        expect(clearance).toBeGreaterThanOrEqual(0);
      });
  });

// Intent: there is nothing to read yet, so the caret and a placeholder in the page's language stay with it.
test("an empty or hidden field keeps the direction of a right-to-left page", async ({ page }) => {
  const input = await openShown(page, "rtl");
  await input.fill("");
  await expect(input).toHaveCSS("direction", "rtl");
  await input.fill("Sunflowerfield7!");
  await expect(input).toHaveCSS("direction", "ltr");
  await page.getByRole("button", { name: "Show password" }).first().click();
  await expect(input).toHaveAttribute("type", "password");
  await expect(input).toHaveCSS("direction", "rtl");
});
