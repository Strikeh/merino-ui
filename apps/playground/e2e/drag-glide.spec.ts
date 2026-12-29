import { expect, test } from "@playwright/test";
import { openItem } from "./helpers";

// Intent: the Drag and glide recipe lets a mouse drag content that then rests on a snap point, and has
// no glide in reduced motion. The stylesheet carries the glide's time, so it is read in a browser.
for (const reduced of [false, true]) {
  test(`a flick ${reduced ? "rests at once in reduced motion" : "glides to a snap point"}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
    await openItem(page, "drag-glide");
    const list = page.getByRole("list", { name: "Glaze colours" });
    await expect(list).toBeVisible();
    await page.evaluate(() => {
      const phases: string[] = [];
      Object.assign(window, { phases });
      const list = document.querySelector<HTMLElement>('[aria-label="Glaze colours"]')!;
      new MutationObserver(() => phases.push(list.style.translate)).observe(list, {
        attributeFilter: ["style"],
      });
    });
    const box = (await list.boundingBox())!;
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + 250, y);
    await page.mouse.down();
    await page.mouse.move(box.x + 100, y, { steps: 3 });
    await page.mouse.up();
    const at = () => list.evaluate((el) => Number.parseFloat(el.style.translate));
    await expect(list.locator("xpath=..")).not.toHaveAttribute("data-merino-gliding");
    const rest = await at();
    expect(rest).toBeLessThan(-150);
    expect(rest % 112).toBeCloseTo(0);
    const writes = await page.evaluate(() => (window as unknown as { phases: string[] }).phases);
    // Three writes follow the drag; a glide adds many, a cut adds one.
    if (reduced) expect(writes.length).toBeLessThanOrEqual(4);
    else expect(writes.length).toBeGreaterThan(8);
  });
}
