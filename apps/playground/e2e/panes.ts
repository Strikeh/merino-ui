import { expect, test } from "@playwright/test";
import { openItem } from "./helpers";

/**
 * A screen with a list beside a pane, its parts named "<id>-row", "<id>-list" and the pane's slot.
 * Intent (component-groups plan, Screens): what a narrow page shows and where focus goes, which
 * jsdom cannot see.
 */
export function walkPanes(id: string, detail: string): void {
  const row = `[data-slot="${id}-row"]`;
  const list = `[data-slot="${id}-list"]`;
  const pane = `[data-slot="${detail}"]`;

  test.describe(id, () => {
    test("on a narrow page swaps the list for what was opened, and focus with it", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 360, height: 780 });
      await openItem(page, id);
      const second = page.locator(row).nth(1);
      await expect(page.locator(pane)).toBeHidden();
      await second.focus();
      await page.keyboard.press("Enter");
      await expect(page.locator(list)).toBeHidden();
      await expect(page.locator(pane)).toBeFocused();
      await page.getByRole("button", { name: "Back to list" }).click();
      await expect(page.locator(pane)).toBeHidden();
      await expect(second).toBeFocused();
    });

    test("on a wide page shows both and leaves focus on the row", async ({ page }) => {
      await openItem(page, id);
      const second = page.locator(row).nth(1);
      await second.focus();
      await page.keyboard.press("Enter");
      await expect(second).toHaveAttribute("aria-current", "true");
      await expect(page.locator(pane)).toBeVisible();
      await expect(second).toBeFocused();
      await expect(page.getByRole("button", { name: "Back to list" })).toBeHidden();
    });
  });
}
