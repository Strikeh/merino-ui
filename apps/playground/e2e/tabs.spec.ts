import { expect, test } from "@playwright/test";
import { openItem, placesAfterHiding, settled } from "./helpers";

// Intent: the number on the More button reads as a badge, not as one more tab's count. The defect: in
// the pill variant it had the bar's own colour. Only a browser resolves the theme's colours.
for (const theme of ["light", "dark"]) {
  test(`in the ${theme} theme the More count stands out from the pill bar`, async ({ page }) => {
    await openItem(page, "tabs", { theme });
    const strip = page.locator('[data-slot="tabs"]').filter({
      has: page.getByRole("tablist", { name: "Workspace sections" }),
    });
    await expect(strip.locator('[data-slot="tabs-more-count"]')).toBeVisible();
    const fill = (slot: string) =>
      strip
        .locator(`[data-slot="${slot}"]`)
        .evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(await fill("tabs-more-count")).not.toBe(await fill("tabs-bar"));
  });
}

// Bug: hidden and shown again, a list slid its line in from its start to the tab that was chosen all along.
test("a list that was hidden comes back with its line under the chosen tab", async ({ page }) => {
  await openItem(page, "tabs", { motion: "full" });
  const list = page.getByRole("tablist", { name: "Project sections" });
  await list.getByRole("tab", { name: "Members" }).click();
  await settled(page);
  const seen = await placesAfterHiding(
    page,
    '[aria-label="Project sections"] [data-slot="tabs-indicator"]',
  );
  expect(seen.shown).toEqual([seen.rest]);
});
