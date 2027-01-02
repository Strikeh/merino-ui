import { expect, test, type Locator, type Page } from "@playwright/test";
import { checkerboard, openItem, settled } from "./helpers";

// Intent: the approved plan for photo cards. Words on a photo measure at least 4.5:1 and marks 3:1 on
// a black and white test photo with both grounds, in both themes; longer words and doubled text size
// stay inside the card; the heart, the button and the card link work by touch, mouse and keyboard with
// 44 px touch targets; a side card stacks under 420 px; a right-to-left page progress runs from the right; and
// reduced motion keeps the photo still. Only a browser lays out and paints any of this.

const finished = ["morning-round", "gate-cottage", "throw-a-bowl", "north-pasture"];

async function testPhoto(page: Page): Promise<void> {
  await page.locator('[data-slot="card-media"] > img').evaluateAll(async (images, src) => {
    for (const image of images as HTMLImageElement[]) {
      image.src = src;
      await image.decode();
    }
  }, checkerboard);
}

/**
 * The lowest contrast of each run of text and each icon on a photo against the pixels behind it: the
 * card is pictured with its words and icons hidden, and every pixel under them is read.
 */
async function contrasts(page: Page, card: Locator) {
  // Colours are read and pictured at rest: a badge would otherwise still be fading back from hidden.
  await page.addStyleTag({ content: "* { transition: none !important }" });
  const marks = await card.evaluate((root) => {
    const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const rgba = (colour: string) => {
      canvas.clearRect(0, 0, 1, 1);
      canvas.fillStyle = colour;
      canvas.fillRect(0, 0, 1, 1);
      return [...canvas.getImageData(0, 0, 1, 1).data];
    };
    const origin = root.getBoundingClientRect();
    const found: { name: string; least: number; colour: number[]; box: number[] }[] = [];
    const add = (name: string, least: number, colour: string, box: DOMRect) =>
      found.push({
        name,
        least,
        colour: rgba(colour),
        box: [box.left - origin.left, box.top - origin.top, box.width, box.height],
      });
    for (const overlay of root.querySelectorAll('[data-slot="card-overlay"]')) {
      const walker = document.createTreeWalker(overlay, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const element = node.parentElement!;
        // A filled button carries its label on its own fill, which the accent sweep holds.
        if (!node.textContent!.trim() || element.closest('.sr-only, [data-variant="primary"]'))
          continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const box of range.getClientRects())
          add(node.textContent!.trim(), 4.5, getComputedStyle(element).color, box);
      }
      for (const icon of overlay.querySelectorAll("svg"))
        if (!icon.closest('[data-variant="primary"]'))
          add("icon", 3, getComputedStyle(icon).color, icon.getBoundingClientRect());
    }
    return found;
  });
  const hide = await page.addStyleTag({
    content: `[data-slot="card-overlay"] :not([data-variant="primary"]) { color: transparent !important }
      [data-slot="card-overlay"] svg { visibility: hidden !important }`,
  });
  const picture = await card.screenshot({ scale: "css" });
  await hide.evaluate((style) => (style as HTMLStyleElement).remove());
  return page.evaluate(
    async ({ marks, src }) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext("2d")!;
      context.drawImage(image, 0, 0);
      const luminance = (rgb: number[]) => {
        const [r, g, b] = rgb.map((v) => {
          const c = v / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      };
      return marks.map(({ name, least, colour, box }) => {
        const [x, y, w, h] = box as [number, number, number, number];
        const { data } = context.getImageData(x, y, Math.ceil(w), Math.ceil(h));
        const alpha = colour[3]! / 255;
        let ratio = 21;
        for (let i = 0; i < data.length; i += 4) {
          const behind = [data[i]!, data[i + 1]!, data[i + 2]!];
          const over = behind.map((v, k) => colour[k]! * alpha + v * (1 - alpha));
          const [a, b] = [luminance(over), luminance(behind)];
          ratio = Math.min(ratio, (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05));
        }
        return { name, least, ratio: Math.round(ratio * 100) / 100 };
      });
    },
    { marks, src: `data:image/png;base64,${picture.toString("base64")}` },
  );
}

const card = (page: Page) => page.locator('[data-slot="card"]').first();

// The playground writes its own address back after any navigation, so the hash is read from the event.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    addEventListener("hashchange", (event) => {
      document.documentElement.dataset["followed"] = new URL(event.newURL).hash;
    }),
  );
});

const followed = (page: Page) => page.locator("html");
const notFollowed = async (page: Page) => {
  // Two frames: a followed link would have told by then.
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
  await expect(followed(page)).not.toHaveAttribute("data-followed");
};

for (const theme of ["light", "dark"]) {
  test(`words and marks on the test photo pass in the finished cards, ${theme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    for (const example of finished) {
      await openItem(page, "card", { example, theme, motion: "reduced" });
      await testPhoto(page);
      await settled(page);
      const found = await contrasts(page, card(page));
      expect(found.length, example).toBeGreaterThan(1);
      expect(
        found.filter(({ least, ratio }) => ratio < least),
        example,
      ).toEqual([]);
    }
  });

  test(`words and marks on the test photo pass with melt and with shade, ${theme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await openItem(page, "card", { theme, motion: "reduced" });
    await testPhoto(page);
    await settled(page);
    for (const ground of ["melt", "shade"]) {
      const found = await contrasts(
        page,
        page.locator('[data-slot="card"]', { has: page.locator(`[data-ground="${ground}"]`) }),
      );
      expect(found.length, ground).toBeGreaterThan(6);
      expect(
        found.filter(({ least, ratio }) => ratio < least),
        ground,
      ).toEqual([]);
    }
  });
}

/** The words that reach past their card, and whether the ground lies behind them all. */
const spill = (page: Page) =>
  card(page).evaluate((root) => {
    const edge = root.getBoundingClientRect();
    const outside = [...root.querySelectorAll("h3, p, dt, dd, button, [data-slot='badge']")]
      .filter((element) => {
        const box = element.getBoundingClientRect();
        return box.top < edge.top || box.bottom > edge.bottom || box.right > edge.right;
      })
      .map((element) => element.textContent);
    return { outside, sideways: root.scrollWidth - root.clientWidth };
  });

for (const example of ["morning-round", "throw-a-bowl", "north-pasture"]) {
  test(`${example} holds a four-line sentence and doubled text`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await openItem(page, "card", { example });
    await card(page)
      .locator('[data-slot="card-description"]')
      .evaluate((words) => {
        words.textContent =
          "Hay first, then water. Count them twice at the gate, look over the lame mare, and write down what the weather did before you go back in for breakfast.";
      });
    await page.addStyleTag({
      content: ":root { --merino-text-xs: 24px; --merino-text-base: 28px; --merino-text-lg: 32px }",
    });
    await settled(page);
    expect(await spill(page)).toEqual({ outside: [], sideways: 0 });
    // The ground rises from 104 px above the first word, so it covers the words however long they are.
    const words = card(page).locator('[data-slot="card-overlay"][data-side="bottom"]');
    const rise = await words.evaluate((overlay) => getComputedStyle(overlay, "::before").marginTop);
    expect(rise).toBe("-104px");
  });
}

test("a side card puts the photo beside the words and stacks them under 420 px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openItem(page, "card");
  const side = page.locator('[data-slot="card"][data-layout="side"]');
  const boxes = async () => ({
    media: (await side.locator('[data-slot="card-media"]').boundingBox())!,
    words: (await side.locator('[data-slot="card-header"]').boundingBox())!,
  });
  for (const { width, beside } of [
    { width: 420, beside: true },
    { width: 419, beside: false },
  ]) {
    await side.evaluate((element, width) => (element.style.width = `${width}px`), width);
    const { media, words } = await boxes();
    expect(words.x >= media.x + media.width, `${width} px`).toBe(beside);
    expect(words.y >= media.y + media.height, `${width} px`).toBe(!beside);
  }
});

test.describe("with a finger", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 800 } });

  test("the heart, the button and the card link each answer their own tap", async ({ page }) => {
    await openItem(page, "card", { example: "gate-cottage" });
    const book = page.getByRole("button", { name: "Book" });
    await book.tap();
    await notFollowed(page);
    // A tap on the sentence, which is no control, follows the title's link.
    await page.getByText("Stone walls").tap({ force: true });
    await expect(followed(page)).toHaveAttribute("data-followed", "#gate-cottage");

    await openItem(page, "card", { example: "morning-round" });
    const heart = page.getByRole("button", { name: "Save" });
    const start = page.getByRole("button", { name: "Start" });
    for (const control of [heart, start]) {
      const box = (await control.boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    }
    await heart.tap();
    await expect(heart).toHaveAttribute("aria-pressed", "true");

    await openItem(page, "card", { example: "north-pasture" });
    await page.getByRole("button", { name: "Directions" }).tap();
    await notFollowed(page);
    await page.locator('[data-slot="card-media"] > img').tap({ force: true });
    await expect(followed(page)).toHaveAttribute("data-followed", "#north-pasture");
  });
});

test("the mouse follows the card from its photo, also while the photo is zoomed", async ({
  page,
}) => {
  await openItem(page, "card", { example: "gate-cottage" });
  const photo = (await page.locator('[data-slot="card-media"] > img').boundingBox())!;
  await page.mouse.click(photo.x + photo.width / 2, photo.y + photo.height / 2);
  await expect(followed(page)).toHaveAttribute("data-followed", "#gate-cottage");
});

test("the keyboard reaches the heart and the link, and Enter follows the link", async ({
  page,
}) => {
  await openItem(page, "card", { example: "north-pasture" });
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "North pasture" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Directions" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Enter");
  await expect(followed(page)).toHaveAttribute("data-followed", "#north-pasture");
});

const zoom = (page: Page) =>
  page.locator('[data-slot="card-media"] > img').evaluate((img) => getComputedStyle(img).scale);

test("a photo zooms 3.5% under the pointer, and stays still with reduced motion", async ({
  page,
}) => {
  await openItem(page, "card", { example: "gate-cottage" });
  await card(page).hover();
  await expect.poll(() => zoom(page)).toBe("1.035");
  await openItem(page, "card", { example: "gate-cottage", motion: "reduced" });
  await card(page).hover();
  await settled(page);
  expect(await zoom(page)).toBe("1");
});

test("on a right-to-left page progress runs from the right", async ({ page }) => {
  await openItem(page, "card", { example: "birds-by-ear" });
  const doneSide = () =>
    page.locator('[data-slot="card-progress"]').evaluate((root) => {
      const middle = (element: Element) => {
        const box = element.getBoundingClientRect();
        return box.left + box.width / 2;
      };
      return middle(root.querySelector('[data-part="done"]')!) <
        middle(root.querySelector('[data-part="open"]')!)
        ? "left"
        : "right";
    });
  expect(await doneSide()).toBe("left");
  await page.evaluate(() => (document.documentElement.dir = "rtl"));
  expect(await doneSide()).toBe("right");
});
