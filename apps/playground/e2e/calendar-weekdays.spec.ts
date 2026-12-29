import { expect, test } from "@playwright/test";
import { openItem } from "./helpers";
import { openMonth, readWeek, weekFrom, wordyWeeks } from "./weekday-names";

// Intent: a month keeps within its column whatever the length of a language's weekday names. The short
// names stay where they fit, side by side without touching; where they do not, the week is written in
// the locale's narrow names, with the full name still in abbr. Only a browser lays this out.

const views = [
  ["calendar", "controlled"],
  ["date-picker", "form-validation"],
] as const;

for (const { locale, full, short, narrow, startsOn } of wordyWeeks) {
  test.describe(`in ${locale}`, () => {
    test.use({ hasTouch: true, locale, viewport: { width: 320, height: 800 } });

    for (const [id, example] of views) {
      test(`${id} writes the narrow names at 320 px and keeps within its column`, async ({
        page,
      }) => {
        await openMonth(page, id, example);
        expect(await readWeek(page)).toMatchObject({
          names: weekFrom(narrow, startsOn),
          full: weekFrom(full, startsOn),
          pastMonth: 0,
          scrolls: 0,
        });
      });
    }

    test("the short names come back with the room, apart from each other, and go again without it", async ({
      page,
    }) => {
      await openMonth(page, "calendar", "controlled");
      const names = async () => (await readWeek(page)).names;
      await page.setViewportSize({ width: 600, height: 800 });
      await expect.poll(names).toBe(weekFrom(short, startsOn));
      expect((await readWeek(page)).apart).toBeGreaterThan(2.9);
      await page.setViewportSize({ width: 320, height: 800 });
      await expect.poll(names).toBe(weekFrom(narrow, startsOn));
      expect(await readWeek(page)).toMatchObject({ pastMonth: 0, scrolls: 0 });
    });
  });
}

test.describe("in English", () => {
  test.use({ hasTouch: true, locale: "en-US", viewport: { width: 320, height: 800 } });

  for (const [id, example] of views) {
    test(`${id} keeps the short names at 320 px, where they fit`, async ({ page }) => {
      await openMonth(page, id, example);
      expect(await readWeek(page)).toMatchObject({
        names: "Sun Mon Tue Wed Thu Fri Sat",
        pastMonth: 0,
        scrolls: 0,
      });
    });
  }

  test("two months in a container that scrolls stand beside each other, not over each other", async ({
    page,
  }) => {
    await openItem(page, "calendar", { example: "booking-days" });
    const [june, july] = await page.getByRole("grid").all();
    const [left, right] = [(await june!.boundingBox())!, (await july!.boundingBox())!];
    expect(right.x - (left.x + left.width)).toBe(16);
    expect((await readWeek(page)).names).toBe("Sun Mon Tue Wed Thu Fri Sat");
  });
});

test("beside a long text on a wide screen a month keeps its full days", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 600 });
  await openItem(page, "calendar", { example: "controlled" });
  await page.locator('[data-slot="calendar"]').evaluate((calendar) => {
    const row = calendar.parentElement!;
    row.style.cssText = "display: flex; width: auto";
    row.querySelector("p")!.textContent = "We deliver on weekdays from nine to five. ".repeat(12);
  });
  // Seven days of 32 px.
  expect((await page.getByRole("grid").boundingBox())!.width).toBe(224);
});
