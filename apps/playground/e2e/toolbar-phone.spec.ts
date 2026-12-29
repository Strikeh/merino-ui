import { expect, test, type Page } from "@playwright/test";
import { openItem } from "./helpers";

// Intent: on a phone the Toolbar demo keeps to the page's width with every control on the screen, in
// the compact and in the roomiest density. Only a browser lays this out.

const controls = [
  "Undo",
  "Redo",
  "Style guide",
  "Bold",
  "Italic",
  "Underline",
  "Comment",
  "Link",
  "Highlight",
];

const readLayout = (page: Page) =>
  page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    const onScreen = [...document.querySelectorAll('[data-slot="toolbar"] :is(button, a)')].filter(
      (control) => {
        const box = control.getBoundingClientRect();
        return box.left >= 0 && box.right <= clientWidth;
      },
    );
    const label = document.createRange();
    label.selectNodeContents(document.querySelector('[data-slot="toolbar-link"]')!);
    return {
      pageOverflow: scrollWidth - clientWidth,
      onScreen: onScreen.map((control) => control.textContent),
      linkLines: label.getClientRects().length,
    };
  });

for (const width of [320, 360, 390]) {
  test(`at ${width} px the toolbars never widen the page or hide a control`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const density of ["compact", "comfortable"]) {
      await openItem(page, "toolbar", { density });
      expect(await readLayout(page), `at ${density} density`).toEqual({
        pageOverflow: 0,
        onScreen: controls,
        linkLines: 1,
      });
    }
  });
}

test.describe("with a finger", () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 800 } });

  test("at 360 px every toggle turns on or off where it stands", async ({ page }) => {
    await openItem(page, "toolbar");
    for (const { name, pressed } of [
      { name: "Bold", pressed: "false" },
      { name: "Italic", pressed: "true" },
      { name: "Underline", pressed: "true" },
      { name: "Highlight", pressed: "true" },
    ]) {
      const toggle = page.getByRole("button", { name, exact: true });
      await toggle.tap();
      await expect(toggle).toHaveAttribute("aria-pressed", pressed);
    }
    expect((await readLayout(page)).pageOverflow).toBe(0);
  });
});
