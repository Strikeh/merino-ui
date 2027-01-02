import { expect, test, type Locator, type Page } from "@playwright/test";
import { dragFinger, openItem, wrapInScroller } from "./helpers";

// Intent: a scroll area never holds the page. A finger or a wheel moving in a direction the area
// cannot scroll moves what is around it, and one it can scroll stays inside, also at its end.

test.use({ viewport: { width: 375, height: 760 }, hasTouch: true, isMobile: true });

const viewportOf = (page: Page, orientation: "horizontal" | "vertical") =>
  page
    .locator(`[data-slot="scroll-area"][data-orientation="${orientation}"]`)
    .first()
    .locator('[data-slot="scroll-area-viewport"]');

const pageScroll = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

/** Opens an item low on a page that has room to scroll. */
async function openOnLongPage(page: Page, id: string): Promise<void> {
  await openItem(page, id);
  await page.evaluate(() => (document.body.style.padding = "300px 0 3000px"));
}

async function centreOf(page: Page, orientation: "horizontal" | "vertical") {
  const box = (await viewportOf(page, orientation).boundingBox())!;
  return [box.x + box.width / 2, box.y + box.height / 2] as [x: number, y: number];
}

for (const id of ["code-block", "scroll-area"]) {
  test(`a wheel and a finger moving up over a sideways area scroll the page: ${id}`, async ({
    page,
  }) => {
    await openOnLongPage(page, id);
    await expect(viewportOf(page, "horizontal")).toHaveAttribute("data-has-overflow-x", "");
    await page.mouse.move(...(await centreOf(page, "horizontal")));
    await page.mouse.wheel(0, 60);
    await expect.poll(() => pageScroll(page)).toBe(60);
    const [x, y] = await centreOf(page, "horizontal");
    await dragFinger(page, [x, y], [x, y - 200]);
    await expect.poll(() => pageScroll(page)).toBeGreaterThan(200);
  });
}

test("a finger moving sideways over long code scrolls the code and not the page", async ({
  page,
}) => {
  await openOnLongPage(page, "code-block");
  const code = viewportOf(page, "horizontal");
  const [x, y] = await centreOf(page, "horizontal");
  await dragFinger(page, [x + 60, y], [x - 60, y]);
  await expect.poll(() => code.evaluate((element) => element.scrollLeft)).toBeGreaterThan(30);
  expect(await pageScroll(page)).toBe(0);
});

test("a wheel and a finger over a vertical area whose content fits scroll the page", async ({
  page,
}) => {
  await openOnLongPage(page, "scroll-area");
  const list = viewportOf(page, "vertical");
  await expect(list).toHaveAttribute("data-has-overflow-y", "");
  await list.evaluate((element) => (element.parentElement!.style.height = "auto"));
  await expect(list).not.toHaveAttribute("data-has-overflow-y", "");
  await page.mouse.move(...(await centreOf(page, "vertical")));
  await page.mouse.wheel(0, 60);
  await expect.poll(() => pageScroll(page)).toBe(60);
  const [x, y] = await centreOf(page, "vertical");
  await dragFinger(page, [x, y], [x, y - 200]);
  await expect.poll(() => pageScroll(page)).toBeGreaterThan(200);
});

// In both tests below the wheel turns on past the end and then back. The area answering the turn back
// shows that the first turn is over, so what is around the area had its chance to move.
test("a list scrolled to its end does not pass the wheel on to the page", async ({ page }) => {
  await openOnLongPage(page, "scroll-area");
  const list = viewportOf(page, "vertical");
  const end = await list.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
    return element.scrollTop;
  });
  await page.mouse.move(...(await centreOf(page, "vertical")));
  await page.mouse.wheel(0, 60);
  await page.mouse.wheel(0, -40);
  await expect.poll(() => list.evaluate((element) => element.scrollTop)).toBe(end - 40);
  expect(await pageScroll(page)).toBe(0);
});

test("a row scrolled to its end does not pass the wheel on to a scroller around it", async ({
  page,
}) => {
  await openOnLongPage(page, "scroll-area");
  const area = '[data-slot="scroll-area"][data-orientation="horizontal"]';
  await wrapInScroller(page, area, { width: 240 });
  await page.locator(area).evaluate((element) => (element.style.width = "320px"));
  const row = viewportOf(page, "horizontal");
  const end = await row.evaluate((element) => {
    element.scrollLeft = element.scrollWidth;
    return element.scrollLeft;
  });
  const box = (await page.locator("#scroller").boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(60, 0);
  await page.mouse.wheel(-40, 0);
  await expect.poll(() => row.evaluate((element) => element.scrollLeft)).toBe(end - 40);
  expect(await page.locator("#scroller").evaluate((element) => element.scrollLeft)).toBe(0);
});

// Intent: the ask to bring the area up to its example: "a slim scrollbar of its own that shows on hover
// and while scrolling, a draggable thumb, both directions", with a list of sources over a row of files.
test.describe("with a mouse", () => {
  test.use({ viewport: { width: 1280, height: 800 }, hasTouch: false, isMobile: false });

  const barOf = (page: Page, orientation: "horizontal" | "vertical") =>
    page.locator(`[data-slot="scroll-area-scrollbar"][data-orientation="${orientation}"]`);
  const boxOf = async (target: Locator) => (await target.boundingBox())!;

  for (const { orientation, away } of [
    { orientation: "vertical", away: { x: 200, y: 0 } },
    { orientation: "horizontal", away: { x: 0, y: 120 } },
  ] as const) {
    test(`a press just beside the thin thumb takes hold of it, and it stays while held: ${orientation}`, async ({
      page,
    }) => {
      await openItem(page, "scroll-area");
      const down = orientation === "vertical";
      const bar = barOf(page, orientation);
      const thumb = bar.locator('[data-slot="scroll-area-thumb"]');
      const start = await boxOf(thumb);
      const track = await boxOf(bar);
      // One pixel inside the bar, and past the thumb's middle: a press on the track centres the thumb there.
      const x = down ? track.x + 1 : start.x + start.width * 0.75;
      const y = down ? start.y + start.height * 0.75 : track.y + 1;
      await page.mouse.move(x, y);
      await page.mouse.down();
      const place = async () => {
        const box = await boxOf(thumb);
        return Math.round(down ? box.y - start.y : box.x - start.x);
      };
      expect(await place()).toBe(0);

      await page.mouse.move(x + away.x + (down ? 0 : 40), y + away.y + (down ? 40 : 0), {
        steps: 4,
      });
      await expect.poll(place).toBe(40);
      // Base UI calls a scroll over half a second after the last move.
      await expect(bar).not.toHaveAttribute("data-scrolling", "");
      await expect(bar).toHaveCSS("opacity", "1");
      await page.mouse.up();
      await page.mouse.move(1200, 780);
      await expect(bar).toHaveCSS("opacity", "0");
    });
  }

  test("the focus ring is on the control inside, which stands clear of the fade", async ({
    page,
  }) => {
    await openItem(page, "scroll-area");
    const area = page.locator('[data-slot="scroll-area"][data-orientation="vertical"]');
    const shadow = () => area.evaluate((element) => getComputedStyle(element).boxShadow);
    await page.keyboard.press("Tab");
    await expect.poll(shadow).not.toBe("none");
    // The sixth source lies below the list's edge until the keyboard gets there.
    for (let press = 0; press < 6; press++) await page.keyboard.press("Tab");
    const source = page.locator('[data-source="saturday"]');
    await expect(source.locator("a")).toBeFocused();
    expect(await shadow()).toBe("none");
    const list = await boxOf(area);
    const row = await boxOf(source);
    expect(list.y + list.height - (row.y + row.height)).toBeGreaterThanOrEqual(24);
  });

  test("scrollbar always shows both bars, over a sticky header and apart from each other", async ({
    page,
  }) => {
    await openItem(page, "scroll-area", { example: "sticky" });
    const down = barOf(page, "vertical");
    const across = barOf(page, "horizontal");
    await expect(down).toHaveCSS("opacity", "1");
    await expect(across).toHaveCSS("opacity", "1");
    const thumb = await boxOf(down.locator('[data-slot="scroll-area-thumb"]'));
    const top = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x!, y!)?.getAttribute("data-slot"),
      [thumb.x + 2, thumb.y + 4],
    );
    expect(top).toBe("scroll-area-thumb");
    const [a, b] = [await boxOf(down), await boxOf(across)];
    expect(b.x + b.width).toBeLessThanOrEqual(a.x);
    expect(a.y + a.height).toBeLessThanOrEqual(b.y);
  });

  test("an area with a max height is as tall as its rows until it is full, then it scrolls", async ({
    page,
  }) => {
    await openItem(page, "scroll-area", { example: "growing" });
    const area = page.locator('[data-slot="scroll-area"]');
    const rows = area.getByRole("listitem");
    const add = page.getByRole("button", { name: "Add a stop" });
    await expect(rows).toHaveCount(3);
    await expect(area).not.toHaveAttribute("data-has-overflow-y", "");
    expect((await boxOf(area)).height).toBeLessThan(150);
    for (let stop = 4; stop <= 8; stop++) await add.click();
    await expect(rows).toHaveCount(8);
    await expect(area).toHaveAttribute("data-has-overflow-y", "");
    expect((await boxOf(area)).height).toBe(208);
    await expect(rows.last()).toBeInViewport({ ratio: 1 });
  });

  test("pressing a file brings its source into view and marks it", async ({ page }) => {
    await openItem(page, "scroll-area");
    const source = page.locator('[data-source="depot"]');
    const file = page.getByRole("button", { name: "depot-call.m4a" });
    const list = await boxOf(page.locator('[data-slot="scroll-area"]').first());
    const below = async () => {
      const row = await boxOf(source);
      return row.y + row.height - (list.y + list.height);
    };
    expect(await below()).toBeGreaterThan(0);
    await file.click();
    await expect(file).toHaveAttribute("aria-pressed", "true");
    await expect(source).toHaveAttribute("aria-current", "true");
    // The fade is 24 px, and the browser scrolls by whole pixels.
    await expect.poll(below).toBeLessThan(-23);
    await file.click();
    await expect(source).not.toHaveAttribute("aria-current", "true");
  });

  test("the button to the newest line goes there, leaves and hands its focus to the log", async ({
    page,
  }) => {
    await openItem(page, "scroll-area", { example: "newest" });
    const button = page.getByRole("button", { name: "Go to the newest line" });
    await button.click();
    await expect(page.getByText("Sent everyone to 4.2")).toBeInViewport({ ratio: 1 });
    await expect(button).toBeHidden();
    await expect(page.locator('[data-slot="scroll-area-viewport"]')).toBeFocused();
  });
});

// Intent: the ask to check the sticky example and repair it where scrolled rows show through what is
// pinned. Windows scales a laptop's screen by 125 % or 150 %, where a cell can end between two pixels.
for (const deviceScaleFactor of [1.25, 1.5]) {
  test.describe(`on a screen scaled by ${deviceScaleFactor}`, () => {
    test.use({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor,
      hasTouch: false,
      isMobile: false,
    });

    test("nothing that scrolls shows between the pinned rows", async ({ page }) => {
      await openItem(page, "scroll-area", { example: "sticky" });
      const area = page.locator('[data-slot="scroll-area"]');
      await page.addStyleTag({
        content: '[data-slot="scroll-area"] { background: rgb(255 0 255) !important }',
      });
      await area.evaluate((element) => {
        for (const cell of element.querySelectorAll("th"))
          cell.style.borderColor = getComputedStyle(cell).backgroundColor;
        element.querySelector('[data-slot="scroll-area-viewport"]')!.scrollTop = 40;
      });
      const box = (await area.boundingBox())!;
      // Left of the pinned column's words, and clear of the area's round corners and its lower scrollbar.
      const strip = await page.screenshot({
        clip: { x: box.x + 4, y: box.y + 16, width: 4, height: box.height - 48 },
      });
      // The area's magenta has far less green than red; the surface has as much of both.
      const magenta = await page.evaluate(
        async (png) => {
          const image = await createImageBitmap(await (await fetch(png)).blob());
          const canvas = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
          canvas.drawImage(image, 0, 0);
          const { data } = canvas.getImageData(0, 0, image.width, image.height);
          let most = 0;
          for (let i = 0; i < data.length; i += 4) most = Math.max(most, data[i]! - data[i + 1]!);
          return most;
        },
        `data:image/png;base64,${strip.toString("base64")}`,
      );
      expect(magenta).toBeLessThan(5);
    });
  });
}
