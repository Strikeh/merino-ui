import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { itemIds, openItem, settled, themes, widths } from "./helpers";

const registryDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../registry");

/** Every item whose own files name a direction, so a page's direction may change how it looks. */
const directedIds = itemIds.filter((id) =>
  ["components", "blocks", "screens"]
    .map((kind) => path.join(registryDir, kind, id))
    .filter((dir) => existsSync(dir))
    .some((dir) =>
      readdirSync(dir).some(
        (file) =>
          /\.tsx$/.test(file) &&
          !/\.(?:test|example|cover|play)\.tsx$/.test(file) &&
          readFileSync(path.join(dir, file), "utf8").includes("rtl"),
      ),
    ),
);

/**
 * Chromium keeps the pixels it drew while a part was still moving, so its edges land a few levels
 * off, differently on each run. An opacity on the page for two frames makes it draw every part again
 * where it came to rest.
 */
async function redrawn(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const frames = () =>
      new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    document.documentElement.style.opacity = "0.99";
    await frames();
    document.documentElement.style.opacity = "";
    await frames();
  });
}

// Baselines: every item, both themes, three widths, plus one reduced-motion capture.
// Overlays are captured open (?open=1) so the dialog and toasts are in the picture.
for (const id of itemIds) {
  test.describe(`${id} visual`, () => {
    for (const theme of themes) {
      for (const width of widths) {
        test(`${theme} at ${width}px`, async ({ page }) => {
          await page.setViewportSize({ width, height: 800 });
          await openItem(page, id, { theme, open: true });
          await settled(page);
          await redrawn(page);
          await expect(page).toHaveScreenshot([id, `${theme}-${width}.png`], { fullPage: true });
        });
      }
    }

    test("reduced motion, light at 1280px", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 1280, height: 800 });
      await openItem(page, id, { theme: "light", open: true });
      await settled(page);
      await redrawn(page);
      await expect(page).toHaveScreenshot([id, "reduced-light-1280.png"], { fullPage: true });
    });
  });
}

// Intent: a left-to-right part of a right-to-left page in Hebrew looks like any left-to-right page, whose
// picture the baselines hold.
for (const id of directedIds)
  for (const width of [360, 1280] as const)
    test(`${id} visual in a left-to-right part of a Hebrew page ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.route(
        (url) => url.searchParams.has("item"),
        async (route) => {
          const response = await route.fetch();
          const html = await response.text();
          const body = html
            .replace(/<html[^>]*>/, '<html lang="he" dir="rtl">')
            .replace("<body", '<body dir="ltr"');
          await route.fulfill({ response, body });
        },
      );
      await openItem(page, id, { theme: "light", open: true });
      await expect(page.locator('html[dir="rtl"][lang="he"] > body')).toHaveAttribute("dir", "ltr");
      await settled(page);
      await redrawn(page);
      await expect(page).toHaveScreenshot([id, `light-${width}.png`], { fullPage: true });
    });

// Intent: the comparison itself notices a colour that shifts, on a wide surface by a shade nobody would
// point at, and on a label too small to reach a pixel allowance.
const shifts = [
  {
    what: "a toast surface one shade darker",
    id: "toast",
    css: '[data-slot="toast"] { background-color: oklch(from var(--merino-surface-overlay) calc(l - 0.015) c h) }',
  },
  {
    what: "a two-character avatar label in the muted grey",
    id: "avatar",
    css: '[data-slot="avatar-overflow"] { color: var(--merino-fg-muted) }',
  },
];
for (const { what, id, css } of shifts) {
  test(`${what} no longer matches its picture`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await openItem(page, id, { theme: "light", open: true });
    await page.addStyleTag({ content: css });
    await settled(page);
    await redrawn(page);
    await expect(page).not.toHaveScreenshot([id, "light-360.png"], { fullPage: true });
  });
}
