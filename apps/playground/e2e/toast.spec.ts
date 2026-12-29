import { expect, test, type Locator, type Page } from "@playwright/test";
import { openItem, settled, slowDown } from "./helpers";

// Intent (bug fix): a swiped toast stays under the pointer or finger, and one swiped away fades out where
// it was let go. Base UI moves it with an inline transform only while the swipe lasts, so the item's own
// offset must not add to that and must take over once the swipe ends. jsdom has no layout, so this reads
// the box in Chromium.

interface Point {
  x: number;
  y: number;
}

interface Pointer {
  down: (at: Point) => Promise<void>;
  move: (to: Point) => Promise<void>;
  up: () => Promise<void>;
}

function mouse(page: Page): Promise<Pointer> {
  return Promise.resolve({
    down: async ({ x, y }) => {
      await page.mouse.move(x, y);
      await page.mouse.down();
    },
    move: ({ x, y }) => page.mouse.move(x, y),
    up: () => page.mouse.up(),
  });
}

async function finger(page: Page): Promise<Pointer> {
  const client = await page.context().newCDPSession(page);
  const touch = async (type: "touchStart" | "touchMove" | "touchEnd", touchPoints: Point[]) => {
    await client.send("Input.dispatchTouchEvent", { type, touchPoints });
  };
  return {
    down: (at) => touch("touchStart", [at]),
    move: (to) => touch("touchMove", [to]),
    up: () => touch("touchEnd", []),
  };
}

async function place(toast: Locator): Promise<Point> {
  const box = await toast.boundingBox();
  if (!box) throw new Error("the toast has no box");
  return { x: box.x, y: box.y };
}

async function offset(toast: Locator, rest: Point): Promise<Point> {
  const now = await place(toast);
  return { x: Math.round(now.x - rest.x), y: Math.round(now.y - rest.y) };
}

/** Base UI measures a swipe from its first move, and a finger's first move comes only after Chromium's 15 px touch slop. */
const LEAD = 20;

const directions = [
  { name: "sideways", along: (distance: number): Point => ({ x: distance, y: 0 }) },
  { name: "down", along: (distance: number): Point => ({ x: 0, y: distance }) },
];

function describeSwipe(name: string, pointerOf: (page: Page) => Promise<Pointer>) {
  for (const { name: direction, along } of directions) {
    /** Grabs the middle one of the demo's three toasts, which stay until dismissed. */
    const grab = async (page: Page) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await openItem(page, "toast", { open: true });
      const toast = page.locator('[data-slot="toast"]', { hasText: "Storage almost full" });
      await expect(toast).toBeVisible();
      await settled(page);
      const rest = await place(toast);
      const pointer = await pointerOf(page);
      const start = { x: rest.x + 60, y: rest.y + 12 };
      const swipe = (distance: number) => {
        const by = along(LEAD + distance);
        return pointer.move({ x: start.x + by.x, y: start.y + by.y });
      };
      await pointer.down(start);
      await swipe(0);
      return { toast, rest, pointer, swipe };
    };

    test(`a toast stays under the ${name} swiped ${direction}, and returns when let go early`, async ({
      page,
    }) => {
      const { toast, rest, pointer, swipe } = await grab(page);
      await swipe(12);
      await expect.poll(() => offset(toast, rest)).toEqual(along(12));
      // Under the 40 px that dismiss a toast.
      await swipe(30);
      await expect.poll(() => offset(toast, rest)).toEqual(along(30));
      await pointer.up();
      await expect.poll(() => offset(toast, rest)).toEqual({ x: 0, y: 0 });
      await expect(toast).toHaveAttribute("data-state", "open");
    });

    test(`a toast swiped away ${direction} by the ${name} fades out where it was let go`, async ({
      page,
    }) => {
      const { toast, rest, pointer, swipe } = await grab(page);
      await swipe(60);
      await expect.poll(() => offset(toast, rest)).toEqual(along(60));
      await slowDown(page);
      await pointer.up();
      await expect(toast).toHaveAttribute("data-state", "closed");
      // Held 1 ms before the 100 ms exit ends, since a toast leaves the page when its exit does.
      await toast.evaluate((el) => {
        for (const animation of el.getAnimations()) {
          animation.pause();
          animation.currentTime = 99;
        }
      });
      const { x, y } = along(60);
      // Every closing toast also sinks by the 2 px of --merino-exit-y.
      expect(await offset(toast, rest)).toEqual({ x, y: y + 2 });
    });
  }
}

test.describe("with a mouse", () => {
  describeSwipe("pointer", mouse);
});

// Intent (bug fix): a toast past the limit waits out of sight. Base UI only makes it inert, so it stood
// there with buttons that did nothing.
test("past the limit only the newest toasts show, and an older one returns when one of them goes", async ({
  page,
}) => {
  // Three that stay until dismissed, the most that show at once.
  await openItem(page, "toast", { open: true });
  const toast = (title: string) => page.locator('[data-slot="toast"]', { hasText: title });
  await expect(toast("Project published")).toBeVisible();
  await page.getByRole("button", { name: "Show neutral toast" }).click();
  await expect(toast("Draft saved")).toBeVisible();
  await expect(toast("Storage almost full")).toBeVisible();
  await expect(toast("Upload failed")).toBeVisible();
  await expect(toast("Project published")).toBeHidden();

  await toast("Storage almost full").hover();
  await toast("Storage almost full").getByRole("button", { name: "Dismiss notification" }).click();
  await expect(toast("Project published")).toBeVisible();
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  describeSwipe("finger", finger);
});
