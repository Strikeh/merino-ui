import { expect, test } from "@playwright/test";
import { drawnText, offTheLine, openItem, plainTextBeside, settled } from "./helpers";

// `text` is the figure as it is written, `rtl` how plain text draws it on a right-to-left page, from
// the left of the screen. No number here reads the same backwards.
const rows = [
  {
    item: "button",
    row: '[data-variant="link"] [data-slot="button-count"] > [aria-hidden]',
    text: "1,204",
    rtl: "1,204",
  },
  { item: "number-tick", row: ':has(> [data-part="digit"])', text: "1,284", rtl: "1,284" },
  // Two of the twelve characters a password needs are typed, so the hint asks for ten more.
  {
    item: "password-field",
    row: '[data-slot="password-field-hint"] > span > span',
    text: "10",
    rtl: "10",
  },
  {
    item: "stat",
    row: ':nth-match([data-slot="stat-figure"], 1)',
    text: "EUR 48,200",
    rtl: "EUR 48,200",
  },
  { item: "stat", row: ':nth-match([data-slot="stat-figure"], 2)', text: "2.1%", rtl: "2.1%" },
  {
    item: "stat",
    row: ':nth-match([data-slot="stat-figure"], 5)',
    text: "1 h 42 min",
    rtl: "h 42 min 1",
  },
];

// Intent: a figure is read from its left on an Arabic or Hebrew page too, so a row of rolling digits
// must not turn round with the page. It follows the order the same words have as plain text.
for (const { item, row, text, rtl } of rows) {
  for (const direction of ["ltr", "rtl"]) {
    test(`${item} draws ${text} as text does on a ${direction} page`, async ({ page }) => {
      await openItem(page, item);
      await page.evaluate((dir) => document.documentElement.setAttribute("dir", dir), direction);
      if (item === "password-field") await page.getByLabel("New password").fill("ab");
      await settled(page);
      const figure = page.locator(row).first();
      const order = direction === "rtl" ? rtl : text;
      expect(await drawnText(figure)).toBe(order);
      expect(await drawnText(await plainTextBeside(figure, text))).toBe(order);
    });
  }
}

// Intent: a digit stands on the line of the text beside it wherever the page puts it. What stands above a
// figure is often a fraction of a pixel tall, and a digit must not round to another pixel than its line.
for (const { item, row, text } of rows)
  test(`${item} keeps ${text} on one line at every place on the page`, async ({ page }) => {
    await openItem(page, item);
    if (item === "password-field") await page.getByLabel("New password").fill("ab");
    await settled(page);
    const figure = page.locator(row).first();
    // The hint's number stands among its words.
    const line = item === "password-field" ? figure.locator("..") : figure;
    expect(await offTheLine(figure, line)).toEqual([]);
  });

// Intent: only the digits stay left to right. Space before a NumberTick, set by the caller, still
// falls on the side the page reads from.
test("number-tick keeps its caller's logical spacing on the page's side", async ({ page }) => {
  await openItem(page, "number-tick");
  await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
  const margins = await page.locator("[data-merino-tick]").evaluate((element) => {
    element.style.marginInlineStart = "8px";
    const { marginLeft, marginRight } = getComputedStyle(element);
    return { marginLeft, marginRight };
  });
  expect(margins).toEqual({ marginLeft: "0px", marginRight: "8px" });
});
