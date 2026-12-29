import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { accents, itemIds, openItem, settled, themes } from "./helpers";

// Real Chromium, so colour contrast is checked too: every item, both themes, every accent.
// One load per item and theme: the first accent gets every rule, the other nine only colour contrast,
// with the accent set on the open page the way the playground's own ?accent= address sets it.
for (const id of itemIds) {
  for (const theme of themes) {
    test(`${id} has no axe violations in ${theme}, in every accent`, async ({ page }) => {
      const problems: string[] = [];
      const [first, ...others] = accents;
      await openItem(page, id, { theme, accent: first, open: true });
      await settled(page);
      const full = await new AxeBuilder({ page })
        // By default the builder carries every node that passed out of the page and into a blank one:
        // 5 MB per accent for a year of days, four fifths of the sweep's time. In this mode axe
        // finishes inside the page, frames included, and only what it found wrong comes back.
        .setLegacyMode()
        .options({ resultTypes: ["violations"] })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        // Base UI's focus guards are aria-hidden and tabbable on purpose: they route Tab between
        // an open panel and its trigger. Axe reads that as aria-hidden-focus; nothing else is skipped.
        .exclude("[data-base-ui-focus-guard]")
        .analyze();
      for (const violation of full.violations) {
        problems.push(
          `${id} ${theme} ${first}: ${violation.id} ${violation.nodes.map((n) => n.target.join(" ")).join(" | ")}`,
        );
      }
      for (const accent of others) {
        // Neutral is the first accent and is never set here: the page is already neutral.
        await page.evaluate(
          (name) => document.documentElement.setAttribute("data-accent", name),
          accent,
        );
        await settled(page);
        const contrast = await new AxeBuilder({ page })
          .setLegacyMode()
          .options({ resultTypes: ["violations"] })
          .withRules(["color-contrast"])
          .exclude("[data-base-ui-focus-guard]")
          .analyze();
        for (const violation of contrast.violations) {
          problems.push(
            `${id} ${theme} ${accent}: ${violation.id} ${violation.nodes.map((n) => n.target.join(" ")).join(" | ")}`,
          );
        }
      }
      expect(problems).toEqual([]);
    });
  }
}
