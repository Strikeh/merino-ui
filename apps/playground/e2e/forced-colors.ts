import type { Page } from "@playwright/test";
import { openItem, settled } from "./helpers";

export const slot = (page: Page, name: string) => page.locator(`[data-slot="${name}"]`).first();

/** Highlight as this system paints it. */
export const highlight = (page: Page) =>
  page.evaluate(() => {
    const probe = document.body.appendChild(document.createElement("div"));
    probe.style.cssText = "forced-color-adjust: none; color: Highlight";
    const colour = getComputedStyle(probe).color;
    probe.remove();
    return colour;
  });

export async function showForced(page: Page, item: string, choose?: (page: Page) => Promise<void>) {
  await page.emulateMedia({ forcedColors: "active" });
  await openItem(page, item);
  await settled(page);
  await choose?.(page);
  await settled(page);
}

export const outline = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((element) => {
      const style = getComputedStyle(element);
      return style.outlineStyle === "none" ? "none" : style.outlineColor;
    });
