import { expect, test } from "@playwright/test";
import { openItem } from "./helpers";
import { testItemMotion } from "./item-motion";

// Intent (parity round 4): when a stat's value changes after the first render, its digits roll
// through number-tick; the first render does not move, and reduced motion, from the system setting
// or data-motion="reduced", changes the figure at once.
testItemMotion("stat", {
  subject: '[data-slot="stat-figure"]',
  act: (page) => page.getByRole("button", { name: "Add a member" }).click(),
  full: ["transform"],
  durations: ["--merino-dur-slow"],
});

// Intent: the approved Dashboard plan: a StatGroup does not shrink inside a column. A card clips its
// overflow, so a column lets it shrink to nothing and the figures are cut off.
test("a framed stat group in a column too short for it keeps its figures", async ({ page }) => {
  await openItem(page, "stat");
  const group = page.locator('[data-slot="stat-group"][data-variant="outline"]').first();
  const kept = await group.evaluate((el) => {
    const column = document.createElement("div");
    column.style.cssText = "display:flex;flex-direction:column;height:40px";
    el.replaceWith(column);
    column.append(el);
    const list = el.querySelector('[data-slot="stat-group-list"]')!;
    return el.getBoundingClientRect().height - list.getBoundingClientRect().height;
  });
  expect(kept).toBeGreaterThanOrEqual(0);
});
