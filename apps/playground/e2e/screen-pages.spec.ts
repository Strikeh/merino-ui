import { expect, test, type Page } from "@playwright/test";
import { cutOffFocusRing, itemIds, openItem } from "./helpers";

// Intent (component-groups plan, Screens): every screen gains a skip link. What jsdom cannot see is
// walked here: that the link shows once focused and where Enter lands.

const screens = itemIds.filter((id) => id.endsWith("-screen"));

/** Whether focus is on or past the skip link's target, so nothing before it is next. */
const focusPlace = (page: Page, id: string) =>
  page.evaluate((target) => {
    const at = document.getElementById(target)!;
    const active = document.activeElement!;
    if (active === at) return "target";
    if (at.contains(active)) return "inside";
    return "elsewhere";
  }, id);

for (const id of screens) {
  test(`${id}: the skip link shows on the first Tab and Enter lands past what comes before`, async ({
    page,
  }) => {
    await openItem(page, id);
    const link = page.getByRole("link", { name: "Skip to content" });
    await expect(link).toHaveCSS("opacity", "0");
    await page.keyboard.press("Tab");
    await expect(link).toBeFocused();
    await expect(link).toHaveCSS("opacity", "1");
    const target = (await link.getAttribute("href"))!.slice(1);
    await page.keyboard.press("Enter");
    await expect.poll(() => focusPlace(page, target)).toBe("target");
    await expect.poll(() => cutOffFocusRing(page), "the focus ring is cut off").toBeNull();
    await page.keyboard.press("Tab");
    await expect.poll(() => focusPlace(page, target)).toBe("inside");
  });
}
