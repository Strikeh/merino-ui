import { expect, test, type Locator, type Page } from "@playwright/test";
import { accents, openItem, settled, themes } from "./helpers";

// Intent (the brief for Credit card): a width that keeps the card's proportions, words that stay
// readable in light and dark on every look and on glass, and a card that holds on a phone and from
// right to left.

const card = '[data-slot="credit-card"]';
/** What a person reads on the card, and the least contrast of each: 4.5 for words, 3 for the waves. */
const parts = {
  company: 4.5,
  number: 4.5,
  holder: 4.5,
  expires: 4.5,
  contactless: 3,
} as const;

/** The words whose colour comes too close to what the page draws behind them, pixel by pixel. */
async function faint(page: Page): Promise<string[]> {
  await settled(page);
  const words = await page.evaluate(
    ({ card, parts }) => {
      const context = document
        .createElement("canvas")
        .getContext("2d", { willReadFrequently: true })!;
      return [...document.querySelectorAll<HTMLElement>(card)].flatMap((face, index) =>
        Object.entries(parts).map(([part, least]) => {
          const element = face.querySelector<HTMLElement>(`[data-slot="credit-card-${part}"]`)!;
          context.fillStyle = getComputedStyle(element).color;
          context.fillRect(0, 0, 1, 1);
          // The label a screen reader gets comes first; the words a person sees come last.
          const seen = /holder|expires/.test(part) ? element.lastElementChild! : element;
          const { x, y, width, height } = seen.getBoundingClientRect();
          const { variant, band } = face.dataset;
          return {
            name: `${index} ${variant} ${band} ${part}`,
            least,
            colour: [...context.getImageData(0, 0, 1, 1).data],
            box: [x + scrollX, y + scrollY, width, height] as const,
          };
        }),
      );
    },
    { card, parts },
  );
  expect(words.length).toBeGreaterThan(0);
  const hidden = await page.addStyleTag({
    content: Object.keys(parts)
      .map((part) => `[data-slot="credit-card-${part}"] { opacity: 0 !important }`)
      .join("\n"),
  });
  const picture = (await page.screenshot({ fullPage: true })).toString("base64");
  await hidden.evaluate((style) => (style as HTMLStyleElement).remove());
  return page.evaluate(
    async ({ picture, words }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${picture}`;
      await image.decode();
      const context = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
      context.drawImage(image, 0, 0);
      const luminance = (pixel: ArrayLike<number>) => {
        const [r, g, b] = [pixel[0]!, pixel[1]!, pixel[2]!]
          .map((byte) => byte / 255)
          .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [
          number,
          number,
          number,
        ];
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      return words.flatMap(({ name, least, colour, box: [x, y, width, height] }) => {
        const { data } = context.getImageData(x, y, width, height);
        const word = luminance(colour);
        let worst = 21;
        for (let at = 0; at < data.length; at += 4) {
          const behind = luminance(data.subarray(at, at + 3));
          worst = Math.min(
            worst,
            (Math.max(word, behind) + 0.05) / (Math.min(word, behind) + 0.05),
          );
        }
        return worst < least ? [`${name} ${worst.toFixed(2)}`] : [];
      });
    },
    { picture, words },
  );
}

for (const theme of themes) {
  test(`every look keeps its words readable at every accent, ${theme}`, async ({ page }) => {
    await openItem(page, "credit-card", { theme });
    const found: Record<string, string[]> = {};
    for (const accent of accents) {
      await page.locator(card).evaluateAll((cards, accent) => {
        for (const face of cards) {
          if (accent === "neutral") face.removeAttribute("data-accent");
          else face.setAttribute("data-accent", accent);
        }
      }, accent);
      found[accent] = await faint(page);
    }
    expect(found).toEqual(Object.fromEntries(accents.map((accent) => [accent, []])));
  });

  test(`glass keeps its words readable over any background, ${theme}`, async ({ page }) => {
    await openItem(page, "credit-card", { theme, example: "glass" });
    const found: Record<string, string[]> = {};
    const backgrounds = [
      "black",
      "white",
      "red",
      "lime",
      "blue",
      "yellow",
      "linear-gradient(90deg, black 50%, white 50%)",
      "repeating-linear-gradient(90deg, black 0 40px, white 40px 80px)",
    ];
    for (const background of backgrounds) {
      await page.locator(card).evaluateAll((cards, background) => {
        for (const face of cards) face.parentElement!.style.background = background;
      }, background);
      found[background] = await faint(page);
    }
    expect(found).toEqual(Object.fromEntries(backgrounds.map((background) => [background, []])));
  });
}

/** An ID-1 card is 85.6 by 53.98 mm. */
const RATIO = 1.586;

for (const width of [320, 360, 1280])
  test(`the card keeps its proportions and its place at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await openItem(page, "credit-card");
    const faces = await page.locator(card).evaluateAll((cards) =>
      cards.map((face) => {
        const box = face.getBoundingClientRect();
        const number = face
          .querySelector('[data-slot="credit-card-number"]')!
          .getBoundingClientRect();
        const side = face.querySelector('[data-band="side"] [data-slot="credit-card-band"]');
        return {
          width: box.width,
          ratio: box.width / box.height,
          right: box.right,
          room: (side?.getBoundingClientRect().left ?? box.right) - number.right,
        };
      }),
    );
    expect(faces).toHaveLength(11);
    for (const face of faces) {
      expect(face.ratio).toBeCloseTo(RATIO, 2);
      expect(face.right).toBeLessThanOrEqual(width);
      expect(face.room).toBeGreaterThan(0);
    }
    if (width === 1280)
      expect(faces.map((face) => face.width)).toEqual([
        340, 340, 340, 340, 340, 340, 340, 340, 240, 340, 340,
      ]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });

test("the card keeps its proportions in the layouts it is put in", async ({ page }) => {
  await openItem(page, "credit-card");
  const measure = (layout: string) =>
    page.evaluate(
      ({ card, layout }) => {
        const host = document.createElement("div");
        host.innerHTML = layout;
        document.body.append(host);
        const slot = host.querySelector("slot")!;
        const copy = document.querySelector(card)!.cloneNode(true) as HTMLElement;
        slot.replaceWith(copy);
        const { width, height } = copy.getBoundingClientRect();
        host.remove();
        return { width, ratio: Number((width / height).toFixed(2)) };
      },
      { card, layout },
    );
  // A grid or flex column takes the px width of what it holds as its least width, and would push a
  // phone's page wider.
  expect(await measure('<div style="width:280px;display:grid"><slot></slot></div>')).toEqual({
    width: 280,
    ratio: 1.59,
  });
  // A row stretches what it holds to its tallest part.
  expect(
    await measure(
      '<div style="display:flex;width:900px"><slot></slot><p style="height:400px">Beside</p></div>',
    ),
  ).toEqual({ width: 340, ratio: 1.59 });
  expect(
    await measure(
      '<div style="display:flex;width:400px"><slot></slot><p style="flex:none;width:200px">Beside</p></div>',
    ),
  ).toEqual({ width: 200, ratio: 1.59 });
  // A box that shrinks to what it holds gives no width of its own.
  expect(await measure('<div style="display:inline-block"><slot></slot></div>')).toEqual({
    width: 340,
    ratio: 1.59,
  });
});

test("the card mirrors from right to left, and the number and date keep their order", async ({
  page,
}) => {
  await openItem(page, "credit-card");
  await page.evaluate(() => (document.documentElement.dir = "rtl"));
  const face = page.locator(`${card}[data-band="side"]`).first();
  const slot = (part: string) => `[data-slot="credit-card-${part}"]`;
  const middle = async (part: Locator) => {
    const box = (await part.boundingBox())!;
    return box.x + box.width / 2;
  };
  const centre = await middle(face);
  // The label a screen reader gets comes first in the holder and the date.
  const start = [
    slot("company"),
    `${slot("holder")} > :last-child`,
    `${slot("expires")} > :last-child`,
  ];
  for (const part of start) expect(await middle(face.locator(part)), part).toBeGreaterThan(centre);
  for (const part of ["contactless", "network", "band"].map(slot))
    expect(await middle(face.locator(part)), part).toBeLessThan(centre);
  const groups = await face
    .locator('[data-slot="credit-card-number"] > span')
    .evaluateAll((spans) =>
      spans
        .map((span) => ({ text: span.textContent, left: span.getBoundingClientRect().left }))
        .sort((a, b) => a.left - b.left)
        .map(({ text }) => text),
    );
  expect(groups).toEqual(["5210", "4478", "9036", "4821"]);
});

test("the number shows and hides in place", async ({ page }) => {
  await openItem(page, "credit-card", { example: "show-number" });
  const last = page.locator('[data-slot="credit-card-number"] > :last-child');
  const before = (await last.boundingBox())!;
  await expect(page.getByRole("img", { name: "Card number ending in 4 8 2 1" })).toBeVisible();
  await page.getByRole("button", { name: "Show number" }).click();
  await expect(
    page.getByRole("img", { name: "Card number 5 2 1 0, 4 4 7 8, 9 0 3 6, 4 8 2 1" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Hide number" })).toBeVisible();
  const after = (await last.boundingBox())!;
  expect(Math.abs(after.x - before.x)).toBeLessThan(0.5);
  expect(after.y).toBe(before.y);
});

test("the live preview fills in what is typed and stays silent", async ({ page }) => {
  await openItem(page, "credit-card", { example: "live-preview" });
  const face = page.locator(card);
  await page.getByRole("textbox", { name: "Card number" }).fill("6304 9871 5520 4178");
  await page.getByRole("textbox", { name: "Name on card" }).fill("Ines Okafor");
  await page.getByRole("textbox", { name: "Expiry date" }).fill("11/30");
  await expect(face.locator('[data-slot="credit-card-number"]')).toHaveText("6304987155204178");
  await expect(face).toContainText("Ines Okafor");
  await expect(face).toContainText("11/30");
  await expect(page.getByRole("group")).toHaveCount(0);
});
