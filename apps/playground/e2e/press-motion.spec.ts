import { expect, test, type Locator } from "@playwright/test";
import { motionModes, moves, openInMode, openItem, settled, slowDown } from "./helpers";

// Intent (bug fix): a press reached its size at once and the Switch thumb crossed its track at once,
// because their transitions named `transform` while their classes set `scale` and `translate`. This reads
// what the browser moves on each, in and out, and that reduced motion moves nothing.

/** The running transitions that change an element's size or place, without its colours. */
async function movement(target: Locator): Promise<Record<string, string>> {
  const { scale, translate } = await moves(target);
  return { ...(scale ? { scale } : {}), ...(translate ? { translate } : {}) };
}

const finish = (target: Locator): Promise<void> =>
  target.evaluate((element) => element.getAnimations().forEach((animation) => animation.finish()));

const presses: Record<string, { target: string; down: string; up: string }> = {
  button: {
    target: '[data-slot="button"][data-variant="secondary"]',
    down: "rest to 0.97, 120 ms",
    up: "0.97 to rest, 100 ms",
  },
  "latch-button": {
    target: '[data-slot="latch-button"]',
    down: "rest to 0.97, 120 ms",
    up: "0.97 to rest, 100 ms",
  },
  toggle: {
    target: '[data-slot="toggle"]',
    down: "rest to 0.97, 120 ms",
    up: "0.97 to rest, 100 ms",
  },
  pagination: {
    target: '[data-slot="pagination-page"]',
    down: "rest to 0.975, 70 ms",
    up: "0.975 to rest, 100 ms",
  },
  checkbox: {
    target: '[data-slot="checkbox"]',
    down: "rest to 0.975, 100 ms",
    up: "0.975 to rest, 100 ms",
  },
  "radio-group": {
    target: '[data-slot="radio"]',
    down: "rest to 0.975, 100 ms",
    up: "0.975 to rest, 100 ms",
  },
  "choice-cards": {
    target: '[data-slot="choice-card"]',
    down: "rest to 0.975, 100 ms",
    up: "0.975 to rest, 100 ms",
  },
  card: {
    target: 'a[data-slot="card"]',
    down: "rest to 0.975, 100 ms",
    up: "0.975 to rest, 100 ms",
  },
};

for (const [id, { target, down, up }] of Object.entries(presses)) {
  for (const mode of motionModes) {
    test(`${id} ${mode.reduced ? "keeps its size" : "eases"} on a press with ${mode.label}`, async ({
      page,
    }) => {
      await openInMode(page, id, mode);
      await settled(page);
      await slowDown(page);
      const pressed = page.locator(target).first();
      await pressed.hover();
      await page.mouse.down();
      expect(await pressed.evaluate((element) => element.matches(":active"))).toBe(true);
      expect(await movement(pressed)).toEqual(mode.reduced ? {} : { scale: down });
      await finish(pressed);
      await page.mouse.up();
      expect(await movement(pressed)).toEqual(mode.reduced ? {} : { scale: up });
    });
  }
}

// Intent: --merino-press-y is 0px in the shipped themes, so only a theme that sets it shows whether
// Button eases that offset too.
test("button eases a press offset its theme sets", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openItem(page, "button");
  await page.addStyleTag({ content: ":root { --merino-press-y: 1px; }" });
  await settled(page);
  await slowDown(page);
  const button = page.locator('[data-slot="button"][data-variant="secondary"]').first();
  await button.hover();
  await page.mouse.down();
  expect(await movement(button)).toEqual({
    scale: "rest to 0.97, 120 ms",
    translate: "rest to 0px 1px, 120 ms",
  });
  await page.mouse.up();
});

for (const mode of motionModes) {
  test(`switch thumb ${mode.reduced ? "jumps" : "slides on the toggle spring"} with ${mode.label}`, async ({
    page,
  }) => {
    await openInMode(page, "switch", mode);
    await settled(page);
    await slowDown(page);
    const control = page.getByRole("switch", { name: "Weekly digest" });
    const thumb = control.locator('[data-slot="switch-thumb"]');
    // The middle, as a switch that is off draws its dot smaller than its box.
    const middle = async () => {
      const box = await thumb.boundingBox();
      return box ? box.x + box.width / 2 : NaN;
    };
    const off = await middle();
    await control.click();
    await expect(control).toHaveAttribute("aria-checked", "true");
    expect(await movement(thumb)).toEqual(
      mode.reduced
        ? {}
        : { scale: "0.72 to rest, 196 ms, spring", translate: "rest to 14px, 196 ms, spring" },
    );
    await finish(thumb);
    expect((await middle()) - off).toBeCloseTo(14, 1);
    await control.click();
    await expect(control).toHaveAttribute("aria-checked", "false");
    expect(await movement(thumb)).toEqual(
      mode.reduced
        ? {}
        : { scale: "rest to 0.72, 196 ms, spring", translate: "14px to rest, 196 ms, spring" },
    );
  });
}
