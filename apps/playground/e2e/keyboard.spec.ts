import { expect, test } from "@playwright/test";
import { cutOffFocusRing, itemData, itemIds, openItem, settled } from "./helpers";

// The path is declared by each demo (keyboardPath) and walked here with a real keyboard. Every stop also
// shows its focus ring whole (docs/contract.md, Accessibility): Number field, Accordion, App sidebar
// and Trend card clip what overflows them, and used to clip the ring of the control inside with it.
for (const id of itemIds) {
  test(`${id} keyboard path`, async ({ page }) => {
    await openItem(page, id);
    const { keyboardPath } = await itemData(page, id);
    expect(keyboardPath.length).toBeGreaterThan(0);
    for (const step of keyboardPath) {
      await page.keyboard.press(step.press);
      if (step.expectVisible) {
        await expect(page.locator(step.expectVisible).first()).toBeVisible();
        await settled(page);
      }
      if (step.expectHidden) await expect(page.locator(step.expectHidden)).toHaveCount(0);
      if (step.expectFocus) {
        await expect(page.locator(step.expectFocus).first()).toBeFocused();
        await expect.poll(() => cutOffFocusRing(page), "the focus ring is cut off").toBeNull();
      }
      if (step.expectAttr) {
        await expect(page.locator(step.expectAttr.selector).first()).toHaveAttribute(
          step.expectAttr.name,
          step.expectAttr.value,
        );
      }
    }
  });
}
