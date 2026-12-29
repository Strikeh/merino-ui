import { expect, test, type Page } from "@playwright/test";
import { openItem, settled } from "./helpers";

const pages = [
  { where: "a right-to-left page", as: { dir: "rtl" }, turned: true },
  { where: "a left-to-right part of it", as: { dir: "rtl", body: "ltr" }, turned: false },
  { where: "a Hebrew page without dir", as: { lang: "he" }, turned: false },
  { where: "a left-to-right page", as: {}, turned: false },
] as const;

type Way = "right" | "left" | "down" | "up";

export interface Drawing {
  item: string;
  example?: string;
  /** Starts the item's popup open. */
  open?: boolean;
  /** Brings a drawing on the page that the item does not start with. */
  show?: (page: Page) => Promise<void>;
  /** Selectors of drawings that turn round, so their own right is the left there. */
  turns?: string[];
  /** Selectors of drawings that point the same way on every page. */
  keeps?: Record<string, Way>;
  /** Selectors of parts that fill from the start of the line. */
  fills?: string[];
  width?: number;
}

/**
 * Gives an open page another direction or language, and its body a direction of its own. What is left out is
 * taken off the page, not emptied: Chromium lays a body with an empty dir out from left to right.
 */
async function turnPage(
  page: Page,
  { dir, lang = "en", body }: { dir?: string; lang?: string; body?: string },
): Promise<void> {
  await page.evaluate(
    ([dir, lang, body]) => {
      document.documentElement.lang = lang;
      for (const [part, way] of [
        [document.documentElement, dir],
        [document.body, body],
      ] as const)
        if (way) part.dir = way;
        else part.removeAttribute("dir");
    },
    [dir, lang, body] as const,
  );
}

/** The way a drawing's own right points on screen, for each visible element. */
const points = (page: Page, selector: string): Promise<Way[]> =>
  page
    .locator(selector)
    .filter({ visible: true })
    .evaluateAll((all) =>
      (all as SVGGraphicsElement[]).map((drawing) => {
        const { a, b } = drawing.getScreenCTM()!;
        if (Math.abs(a) > Math.abs(b)) return a > 0 ? "right" : "left";
        return b > 0 ? "down" : "up";
      }),
    );

/** The side that stays put while a part grows. */
const fillsFrom = (page: Page, selector: string): Promise<string[]> =>
  page.locator(selector).evaluateAll((all) =>
    all.map((part) => {
      const x = Number.parseFloat(getComputedStyle(part).transformOrigin);
      const width = Number.parseFloat(getComputedStyle(part).width);
      return x === 0 ? "left" : Math.abs(x - width) < 0.1 ? "right" : `${x} of ${width} px`;
    }),
  );

/** Fails too when the selector finds nothing. */
const allSay = (read: () => Promise<string[]>, answer: string, message: string) =>
  expect.poll(async () => [...new Set(await read())], { message }).toEqual([answer]);

// Intent: a drawing turns round where its item is laid out from right to left, and nowhere else. A
// left-to-right part of such a page, and a page in Hebrew that does not say dir="rtl", look like any
// left-to-right page.
export function testTurnedDrawings(drawings: Drawing[]): void {
  for (const { item, example, open, show, turns = [], keeps = {}, fills = [], width } of drawings)
    test(`${example ? `${item}, ${example}` : item}: its drawings turn with its own layout only`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: width ?? 1280, height: 900 });
      await openItem(page, item, { motion: "reduced", example, open });
      await show?.(page);
      for (const { where, as, turned } of pages) {
        await turnPage(page, as);
        await settled(page);
        for (const selector of turns)
          await allSay(
            () => points(page, selector),
            turned ? "left" : "right",
            `${selector} on ${where}`,
          );
        for (const [selector, way] of Object.entries(keeps))
          await allSay(() => points(page, selector), way, `${selector} on ${where}`);
        for (const selector of fills)
          await allSay(
            () => fillsFrom(page, selector),
            turned ? "right" : "left",
            `${selector} on ${where}`,
          );
      }
    });
}
