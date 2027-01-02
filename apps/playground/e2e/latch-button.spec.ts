import { expect, test, type Locator, type Page } from "@playwright/test";
import { moves, openItem, settled } from "./helpers";

// Intent: the approved Latch button plan. It keeps one width in all six states, its icon and label stay
// centred as a pair, a try that fails offline waits and goes out on return, and right to left turns the
// pair, the Undo arrow and the side the tint runs to. jsdom lays nothing out, so a browser reads them.

const latches = (page: Page): Locator => page.locator('[data-slot="latch-button"]');

/** Without the rows' shared min-width, so only the button's own labels hold its width. */
async function bare(page: Page): Promise<void> {
  await page.addStyleTag({ content: '[data-slot="latch-button"] { min-width: 0 !important; }' });
}

const widthOf = (button: Locator): Promise<number> =>
  button.evaluate((element) => Math.round(element.getBoundingClientRect().width * 10) / 10);

/** How far the middle of the icon and the label it shows lies from the middle of the button. */
const offCentre = (button: Locator): Promise<number> =>
  button.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const icon = element.querySelector('[data-slot="latch-button-icon"]')!.getBoundingClientRect();
    const label = element
      .querySelector('[data-slot="latch-button-labels"] > [data-active="true"]')!
      .getBoundingClientRect();
    const middle = (Math.min(icon.left, label.left) + Math.max(icon.right, label.right)) / 2;
    return Math.abs(middle - (box.left + box.width / 2));
  });

for (const direction of ["ltr", "rtl"])
  test(`keeps each button's width and centre through every state, ${direction}`, async ({
    page,
    context,
  }) => {
    await openItem(page, "latch-button");
    await page.evaluate((dir) => (document.documentElement.dir = dir), direction);
    await bare(page);
    const [add, follow, invite] = [
      latches(page).nth(0),
      latches(page).nth(1),
      latches(page).nth(2),
    ];
    const widths = await Promise.all([add, follow, invite].map(widthOf));
    const seen = async (button: Locator, index: number, state: string) => {
      await expect(button).toHaveAttribute("data-state", state);
      await settled(page);
      expect(await widthOf(button), `${state} width`).toBe(widths[index]);
      await expect.poll(() => offCentre(button), `${state} centre`).toBeLessThan(1.5);
    };

    await seen(add, 0, "off");
    await add.click();
    await seen(add, 0, "saving");
    await seen(add, 0, "on");
    await add.click();
    await seen(add, 0, "undo");

    await context.setOffline(true);
    await invite.click();
    await seen(invite, 2, "undo");
    await seen(invite, 2, "waiting");
    await context.setOffline(false);
    await seen(invite, 2, "on");

    // A save that finds no line, asked about once the line is back, is a failure.
    await page.evaluate(() => {
      let reads = 0;
      Object.defineProperty(navigator, "onLine", { configurable: true, get: () => reads++ > 0 });
    });
    await follow.click();
    await seen(follow, 1, "undo");
    await seen(follow, 1, "failed");
  });

test("runs the Undo tint toward the start of the line and turns its arrow right to left", async ({
  page,
}) => {
  for (const [direction, origin, way] of [
    ["ltr", "0px", 1],
    ["rtl", "end", -1],
  ] as const) {
    await openItem(page, "latch-button", { motion: "full" });
    await page.evaluate((dir) => (document.documentElement.dir = dir), direction);
    const follow = latches(page).nth(1);
    await follow.click();
    const tint = follow.locator('[data-slot="latch-button-tint"]');
    const read = await tint.evaluate((element) => ({
      origin: Number.parseFloat(getComputedStyle(element).transformOrigin),
      width: (element as HTMLElement).offsetWidth,
    }));
    expect(read.origin).toBeCloseTo(origin === "end" ? read.width : 0, 0);
    const turned = await follow
      .locator('[data-mark="undo"] svg')
      .evaluate((svg) => Math.sign((svg as SVGGraphicsElement).getScreenCTM()!.a));
    expect(turned).toBe(way);
  }
});

test("counts down with reduced motion, and nothing moves", async ({ page }) => {
  await openItem(page, "latch-button", { motion: "reduced" });
  const follow = latches(page).nth(1);
  await settled(page);
  await follow.click();
  await expect(follow.locator('[data-slot="latch-button-count"]')).toHaveText("5");
  await expect(follow.locator('[data-slot="latch-button-tint"]')).toHaveCount(0);
  for (const part of [follow, ...(await follow.locator("*").all())]) {
    const moving = await moves(part);
    expect([moving.scale, moving.translate]).toEqual([undefined, undefined]);
  }
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 360, height: 640 } });

  test("is at least 44 px high, and a tap undoes without ever offering Unfollow", async ({
    page,
  }) => {
    await openItem(page, "latch-button");
    for (const button of await latches(page).all())
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const follow = latches(page).nth(1);
    await follow.tap();
    await expect(follow).toHaveAttribute("data-state", "undo");
    await follow.tap();
    await expect(follow).toHaveAttribute("data-state", "on");
    await expect(follow).toHaveAccessibleName("Following Noor Haddad");
  });
});

test("offers Unfollow once the pointer has left and returned", async ({ page }) => {
  await openItem(page, "latch-button");
  const add = latches(page).nth(0);
  await add.click();
  await expect(add).toHaveAttribute("data-state", "on");
  await expect(add).toHaveAccessibleName("Added Harbour night walk");
  await page.mouse.move(0, 0);
  await add.hover();
  await expect(add).toHaveAccessibleName("Remove Harbour night walk");
});
