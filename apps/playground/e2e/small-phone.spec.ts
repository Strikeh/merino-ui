import { expect, test, type Page } from "@playwright/test";
import { openItem, settled } from "./helpers";

// Intent: on a 320 px phone a month keeps all seven days of the week and both arrows on the screen, on a
// page and in Date picker, and the pages of Tabs, Copy button and Context menu do not scroll sideways. Only a
// browser lays this out.

const pageOverflow = (page: Page) =>
  page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    return scrollWidth - clientWidth;
  });

/** The days and arrows that are cut off at the side of `inside`, and how small the smallest day is. */
const readMonths = (page: Page, inside: string) =>
  page.evaluate((inside) => {
    const edge = document.querySelector(inside)!.getBoundingClientRect();
    const boxes = (selector: string) =>
      [...document.querySelectorAll(`${inside} ${selector}`)].map((control) => ({
        name: control.getAttribute("aria-label"),
        box: control.getBoundingClientRect(),
      }));
    const days = boxes("[data-date]");
    return {
      days: days.length,
      cutOff: [...days, ...boxes("[data-direction]")]
        .filter(({ box }) => box.left < edge.left || box.right > edge.right)
        .map(({ name }) => name),
      narrowest: Math.min(...days.map(({ box }) => box.width)),
      lowest: Math.min(...days.map(({ box }) => box.height)),
    };
  }, inside);

test.describe("with a finger at 320 px", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 800 } });

  for (const { example, days } of [
    { example: undefined, days: 62 },
    { example: "controlled", days: 31 },
    { example: "locale", days: 62 },
  ]) {
    test(`Calendar's ${example ?? "demo"} shows whole months of days 44 px tall`, async ({
      page,
    }) => {
      for (const density of ["compact", "comfortable"]) {
        await openItem(page, "calendar", { example, density });
        expect(await pageOverflow(page), density).toBe(0);
        const months = await readMonths(page, "body");
        expect(months, density).toMatchObject({ days, cutOff: [], lowest: 44 });
        // Seven of 44 px need 308, and the page leaves 288. A long Arabic name takes some of the other days' share.
        expect(months.narrowest, density).toBeGreaterThan(35);
      }
    });
  }

  test("Next month and the last day of the week answer a tap", async ({ page }) => {
    await openItem(page, "calendar", { example: "controlled" });
    await page.getByRole("button", { name: "Next month" }).tap();
    await expect(page.locator('[data-slot="calendar-title"]')).toHaveText("January 2027");
    await page.getByRole("button", { name: "Saturday, January 9, 2027" }).tap();
    await expect(page.getByText("Delivery on 2027-01-09")).toBeVisible();
  });

  test("Date picker opens on a whole month that does not scroll sideways", async ({ page }) => {
    await openItem(page, "date-picker");
    await page.locator('[data-slot="date-picker-trigger"]').first().tap();
    const popup = page.locator('[data-slot="date-picker-popup"]');
    await expect(popup).toBeVisible();
    await settled(page);
    expect(await readMonths(page, '[data-slot="date-picker-popup"]')).toMatchObject({
      days: 31,
      cutOff: [],
      lowest: 44,
    });
    expect(await popup.evaluate((popup) => popup.scrollWidth - popup.clientWidth)).toBe(0);
  });

  test("two months side by side keep days of 44 px and scroll in their own container", async ({
    page,
  }) => {
    await openItem(page, "calendar", { example: "booking-days" });
    expect(await pageOverflow(page)).toBe(0);
    expect(await readMonths(page, "body")).toMatchObject({ narrowest: 44, lowest: 44 });
  });

  test("the Tabs demo folds the tabs that do not fit into More", async ({ page }) => {
    await openItem(page, "tabs");
    expect(await pageOverflow(page)).toBe(0);
    const sections = page.locator('[data-slot="tabs-bar"][data-variant="line"]');
    await expect(sections.getByRole("tab")).toHaveText(["Overview", "Activity"]);
    await expect(sections).toBeInViewport({ ratio: 1 });
    await sections.getByRole("button", { name: "More 2" }).tap();
    await expect(page.getByRole("menuitem", { name: "Billing" })).toBeDisabled();
    await page.getByRole("menuitem", { name: "Members" }).tap();
    await expect(sections.getByRole("tab", { selected: true })).toHaveText("Members");
    await expect(page.getByText("Seven people can edit this workspace.")).toBeVisible();
    expect(await pageOverflow(page)).toBe(0);
  });

  test("Copy button's invite link stands whole above its button", async ({ page }) => {
    await openItem(page, "copy-button", { example: "invite-link" });
    expect(await pageOverflow(page)).toBe(0);
    const address = page.getByText("merino-ui.com/invite/9d2f", { exact: true });
    const button = page.getByRole("button", { name: "Copy link" });
    await expect(address).toBeInViewport({ ratio: 1 });
    await expect(button).toBeInViewport({ ratio: 1 });
    const [above, below] = [(await address.boundingBox())!, (await button.boundingBox())!];
    expect(below.y).toBeGreaterThan(above.y + above.height);
  });

  test("Context menu's canvas keeps to the page", async ({ page }) => {
    await openItem(page, "context-menu", { example: "canvas-options" });
    expect(await pageOverflow(page)).toBe(0);
    const canvas = page.getByLabel("Canvas, right click for view options");
    await expect(canvas).toBeInViewport({ ratio: 1 });
  });
});

test.describe("with a finger at 390 px", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 800 } });

  test("a month with room for it has days of 44 by 44 px", async ({ page }) => {
    await openItem(page, "calendar");
    expect(await readMonths(page, "body")).toMatchObject({ narrowest: 44, lowest: 44 });
  });
});
