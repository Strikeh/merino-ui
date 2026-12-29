import { expect, test, type CDPSession, type Locator, type Page } from "@playwright/test";
import {
  motionModes,
  moves,
  openInMode,
  openItem,
  settled,
  slowDown,
  type MotionMode,
} from "./helpers";
import { comesInFrom, moments, openRightToLeft } from "./right-to-left";

// jsdom has no layout or touch, so these drags run in Chromium on a phone-sized page, where the demo's
// six orders do not fit at part height.
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

interface Point {
  x: number;
  y: number;
}

/**
 * A slow finger: 40 moves 25 ms apart keep the release speed under Base UI's 0.5 px/ms flick
 * threshold for these distances, so the sheet settles by distance alone, not by a flick. The finger
 * stays down until `lift`.
 */
async function press(page: Page, client: CDPSession, from: Point, to: Point) {
  const steps = 40;
  const touch = (type: "touchStart" | "touchMove", share: number) =>
    client.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: [
        {
          x: from.x + (to.x - from.x) * share,
          y: from.y + (to.y - from.y) * share,
          radiusX: 11,
          radiusY: 11,
        },
      ],
    });
  await touch("touchStart", 0);
  for (let step = 1; step <= steps; step++) {
    await touch("touchMove", step / steps);
    await page.waitForTimeout(25);
  }
}

async function lift(client: CDPSession) {
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
}

// Intent (bug fix): a right drawer's rest place was read off screen, at x 390, before its entrance had
// begun, and the drag that followed was compared with that.
test("a drawer whose entrance starts late is read where it rests", async ({ page }) => {
  // Late frames hold the drawer in its starting style, with no transition to wait for yet.
  await page.addInitScript(() => {
    const frame = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => window.setTimeout(() => frame(callback), 500);
  });
  await openItem(page, "drawer");
  await page.getByRole("button", { name: "Filters", exact: true }).tap();
  const panel = page.locator('[data-slot="drawer"]');
  await expect(panel).toBeVisible();
  await settled(page);
  // The 390 px window less the 384 px panel.
  expect((await panel.boundingBox())!.x).toBe(6);
});

// Intent: a bottom sheet with snap points moves between part and full height by a finger drag
// (Drawer snap points, round 4).
test("a finger drag up on a part-height sheet opens it to full height, and a drag down returns it", async ({
  page,
  context,
}) => {
  await openItem(page, "drawer");
  await page.getByRole("button", { name: "Orders" }).tap();
  const sheet = page.locator('[data-slot="drawer"][data-snapped]');
  await expect(sheet).toBeVisible();
  await expect(sheet).not.toHaveAttribute("data-expanded");
  await settled(page);
  const client = await context.newCDPSession(page);

  // The drag starts on an order, not the grabber: content taller than the part height is where a
  // scrolling sheet kept the drag for itself.
  const row = await sheet.getByText("ORD-2041").boundingBox();
  if (!row) throw new Error("the first order has no box");
  const y = row.y + row.height / 2;
  await press(page, client, { x: 195, y }, { x: 195, y: y - 300 });
  await lift(client);
  await expect(sheet).toHaveAttribute("data-expanded", "");
  await settled(page);
  await expect(sheet.getByText("ORD-2046")).toBeInViewport();

  const grabber = await sheet.locator('[data-slot="drawer-grabber"]').boundingBox();
  if (!grabber) throw new Error("the grabber has no box");
  await press(page, client, { x: 195, y: grabber.y + 2 }, { x: 195, y: grabber.y + 382 });
  await lift(client);
  await expect(sheet).toBeVisible();
  await expect(sheet).not.toHaveAttribute("data-expanded");
});

/**
 * The demo's drawers. A finger from `from` to `early` stays under half the panel, which is what dismisses
 * it, and one to `past` goes over. `back` is the way to rest after `early`: the panel trails the finger by
 * Chromium's touch slop. `away` is where the panel waits outside its edge.
 */
const drawers = [
  {
    name: "on the right",
    trigger: "Filters",
    from: { x: 60, y: 400 },
    early: { x: 180, y: 400 },
    back: "translate3d(102px, 0px, 0px) scale(1) to rest",
    past: { x: 360, y: 400 },
    away: "100%",
  },
  {
    name: "on the left",
    trigger: "Navigation",
    from: { x: 280, y: 400 },
    early: { x: 160, y: 400 },
    back: "translate3d(-102px, 0px, 0px) scale(1) to rest",
    past: { x: 30, y: 400 },
    away: "-100%",
  },
  {
    name: "at the bottom",
    trigger: "Share",
    from: { x: 195, y: 710 },
    early: { x: 195, y: 790 },
    back: "translate3d(0px, 64px, 0px) scale(1) to rest",
    past: { x: 195, y: 835 },
    away: "0px 100%",
  },
  {
    name: "with snap points",
    trigger: "Orders",
    from: { x: 195, y: 534 },
    early: { x: 195, y: 654 },
    back: "translateY(610px) to translateY(508px)",
    past: { x: 195, y: 790 },
    away: "0px 100%",
  },
];

/** Opens a drawer of the demo, drags it with the finger still down, then slows the clock for the release. */
async function hold(
  page: Page,
  mode: MotionMode,
  { trigger, from }: { trigger: string; from: Point },
  to: Point,
) {
  await openInMode(page, "drawer", mode);
  await page.getByRole("button", { name: trigger, exact: true }).tap();
  const panel = page.locator('[data-slot="drawer"]');
  await expect(panel).toBeVisible();
  await settled(page);
  const rest = await panel.boundingBox();
  const client = await page.context().newCDPSession(page);
  await press(page, client, from, to);
  const held = await panel.boundingBox();
  expect(held).not.toEqual(rest);
  await slowDown(page);
  return { panel, client, rest, held };
}

for (const drawer of drawers) {
  for (const mode of motionModes) {
    // Intent (bug fix): a drawer let go before its dismiss distance was back at rest in the next frame. It
    // eases back from where the finger held it, and with reduced motion it is at rest at once.
    test(`a drawer ${drawer.name} let go early ${mode.reduced ? "is back at once" : "eases back"} with ${mode.label}`, async ({
      page,
    }) => {
      const { panel, client, rest } = await hold(page, mode, drawer, drawer.early);
      await lift(client);
      await expect(panel).not.toHaveAttribute("data-swiping");
      expect(await moves(panel)).toEqual(
        mode.reduced ? {} : { transform: `${drawer.back}, 272 ms, spring` },
      );
      await panel.evaluate((el) => el.getAnimations().forEach((animation) => animation.finish()));
      expect(await panel.boundingBox()).toEqual(rest);
      await expect(panel).toHaveAttribute("data-open");
    });

    // Intent (bug fix): a drawer swiped past its dismiss distance was gone in the frame after the finger
    // let go. It leaves as it does on Escape, only from where the finger held it: it slides on to outside
    // its edge while it fades, and with reduced motion it fades in place.
    test(`a drawer ${drawer.name} swiped away ${mode.reduced ? "fades in place" : "slides out from the finger"} with ${mode.label}`, async ({
      page,
    }) => {
      const { panel, client, held } = await hold(page, mode, drawer, drawer.past);
      await lift(client);
      await expect
        .poll(() => moves(panel))
        .toEqual(
          mode.reduced
            ? { opacity: "1 to 0, 90 ms" }
            : { opacity: "1 to 0, 100 ms", translate: `rest to ${drawer.away}, 220 ms` },
        );
      // A 0 ms move is no transition, so `moves` cannot see a panel that jumps before it fades. Back at
      // the start of its exit, the panel is where the finger held it.
      await panel.evaluate((el) =>
        el.getAnimations().forEach((animation) => {
          animation.pause();
          animation.currentTime = 0;
        }),
      );
      expect(await panel.boundingBox()).toEqual(held);

      await panel.evaluate((el) => el.getAnimations().forEach((animation) => animation.finish()));
      await expect(panel).toHaveCount(0);
    });
  }
}

// Intent (bug fix): Drawer's manifest says that `modal` false leaves the page interactive. The scrim was
// drawn anyway, and it took every press meant for the page.
test.describe("a drawer that is not modal", () => {
  const openLeft = async (page: Page) => {
    await openItem(page, "drawer", { example: "left-side" });
    const trigger = page.getByRole("button", { name: "Open navigation" });
    await trigger.click();
    const panel = page.getByRole("dialog", { name: "Navigation" });
    await expect(panel).toBeVisible();
    await settled(page);
    return { trigger, panel };
  };

  const markPress = (target: Locator) =>
    target.evaluate((el) =>
      el.addEventListener("click", () => el.setAttribute("data-pressed", "")),
    );

  /** The part of the drawer a press at this point lands on, or "page" for anything behind it. */
  const pressedAt = (page: Page, { x, y }: Point) =>
    page.evaluate(
      (at) =>
        document
          .elementFromPoint(at.x, at.y)
          ?.closest('[data-slot="drawer-backdrop"], [data-slot="drawer-viewport"]')
          ?.getAttribute("data-slot") ?? "page",
      { x, y },
    );

  test.describe("on a desktop", () => {
    // The example's trigger spans the page, so beside the 320 px panel most of it stays in reach.
    test.use({ viewport: { width: 1280, height: 720 }, hasTouch: false, isMobile: false });

    test("draws no scrim and lets a press reach the page, while the panel takes its own", async ({
      page,
    }) => {
      const { trigger, panel } = await openLeft(page);
      await expect(page.locator('[data-slot="drawer-backdrop"]')).toHaveCount(0);

      const link = panel.getByRole("link", { name: "Members" });
      await markPress(link);
      await link.click();
      await expect(link).toHaveAttribute("data-pressed", "");
      await expect(panel).toBeVisible();

      await markPress(trigger);
      await page.mouse.click(800, 48);
      await expect(trigger).toHaveAttribute("data-pressed", "");
    });

    test("lets a press through the panel while it slides out", async ({ page }) => {
      const { panel } = await openLeft(page);
      const centre = { x: 160, y: 360 };
      expect(await pressedAt(page, centre)).toBe("drawer-viewport");
      await slowDown(page);
      await page.keyboard.press("Escape");
      await expect(panel).toHaveAttribute("data-closed", "");
      expect(await pressedAt(page, centre)).toBe("page");
    });
  });

  test("still follows a finger and leaves with it", async ({ page, context }) => {
    const { panel } = await openLeft(page);
    const client = await context.newCDPSession(page);
    await press(page, client, { x: 280, y: 400 }, { x: 30, y: 400 });
    // A touch the panel misses closes the drawer too, as a press beside it, so read the drag itself.
    await expect(panel).toHaveAttribute("data-swiping", "");
    await lift(client);
    await expect(panel).toHaveCount(0);
  });
});

// Intent: on a right-to-left page a side drawer stands at the other edge. It comes in from that edge, and a
// finger puts it away towards it and not across the page.
for (const moment of moments)
  for (const { trigger, from, towards } of [
    { trigger: "Filters", from: -384, towards: "left" },
    { trigger: "Navigation", from: 320, towards: "right" },
  ] as const)
    test(`on a page turned right to left ${moment} the ${trigger} drawer comes from and goes to its edge`, async ({
      page,
    }) => {
      await openRightToLeft(page, "drawer", moment, "full");
      await slowDown(page);
      await page.getByRole("button", { name: trigger, exact: true }).tap();
      const panel = page.locator('[data-slot="drawer"]');
      expect(await comesInFrom(panel)).toBeCloseTo(from, 0);

      const client = await page.context().newCDPSession(page);
      const [left, right] = [
        { x: 80, y: 400 },
        { x: 310, y: 400 },
      ];
      const [away, back] = towards === "left" ? [left, right] : [right, left];
      await press(page, client, away, back);
      await lift(client);
      await expect(panel).not.toHaveAttribute("data-swiping");
      await expect(panel).toHaveAttribute("data-open");
      await press(page, client, back, away);
      await lift(client);
      await expect(panel).not.toHaveAttribute("data-open");
    });

test("on a Hebrew page laid out from left to right a drawer keeps to its edge", async ({
  page,
}) => {
  await openItem(page, "drawer", { motion: "full" });
  await page.evaluate(() => (document.documentElement.lang = "he"));
  await slowDown(page);
  await page.getByRole("button", { name: "Filters", exact: true }).tap();
  expect(await comesInFrom(page.locator('[data-slot="drawer"]'))).toBeCloseTo(384, 0);
});
