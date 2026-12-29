import { expect, test } from "@playwright/test";
import { wrongCursors } from "./cursors";
import { openItem, settled } from "./helpers";

// Intent: the request that every button and link shows the pointing hand under the mouse. Browsers draw
// an arrow on a button, so a button without a cursor of its own had one. A disabled one never shows the hand.

test("every button and link on the start page and in Studio shows the pointing hand", async ({
  page,
}) => {
  // The start page draws every demo, disabled controls included.
  await page.goto("/");
  await page.waitForSelector("html[data-ready]");
  await expect(page.locator("button:disabled").first()).toBeAttached();
  const start = await wrongCursors(page);
  expect(start.wrong).toEqual([]);
  expect(start.seen).toBeGreaterThan(500);

  await page.goto("/?item=button");
  await expect(page.getByRole("button", { name: "Copy theme" })).toHaveCSS("cursor", "pointer");
  expect((await wrongCursors(page)).wrong).toEqual([]);
});

for (const [id, row] of [
  ["dropdown-menu", "dropdown-menu-item"],
  ["context-menu", "context-menu-item"],
] as const) {
  test(`the rows of an open ${id} show the pointing hand, except a disabled one`, async ({
    page,
  }) => {
    await openItem(page, id, { open: true });
    await settled(page);
    const rows = page.locator(`[data-slot="${row}"]`);
    await expect(rows.and(page.locator("[data-disabled]"))).toHaveCSS("cursor", "not-allowed");
    await expect(rows.first()).toHaveCSS("cursor", "pointer");
    expect((await wrongCursors(page)).wrong).toEqual([]);
  });
}
