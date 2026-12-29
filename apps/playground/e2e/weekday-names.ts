import { expect, type Page } from "@playwright/test";
import { openItem, settled } from "./helpers";

/**
 * Languages whose short weekday names are whole words, from Sunday on. Both are written in letters the
 * foundation's font has, so no result hangs on the fonts of the machine.
 */
export const wordyWeeks = [
  {
    locale: "sw",
    full: "Jumapili Jumatatu Jumanne Jumatano Alhamisi Ijumaa Jumamosi",
    short: "Jumapili Jumatatu Jumanne Jumatano Alhamisi Ijumaa Jumamosi",
    narrow: "S M T W T F S",
    startsOn: 1,
  },
  {
    locale: "pt-PT",
    full: "domingo segunda-feira terça-feira quarta-feira quinta-feira sexta-feira sábado",
    short: "domingo segunda terça quarta quinta sexta sábado",
    narrow: "D S T Q Q S S",
    startsOn: 0,
  },
];

/** The names of a week that starts on another day, 0 for Sunday. */
export const weekFrom = (names: string, day: number) => {
  const all = names.split(" ");
  return [...all.slice(day), ...all.slice(0, day)].join(" ");
};

/** Opens Calendar, or a picker with its popover open, in an example that follows the browser's language. */
export async function openMonth(page: Page, id: string, example?: string) {
  await openItem(page, id, { example });
  if (id === "calendar") return;
  await page.locator(`[data-slot="${id}-trigger"]`).first().tap();
  await expect(page.locator(`[data-slot="${id}-popup"]`)).toBeVisible();
  await settled(page);
}

/** The names over the first month, how far it runs past its room, and the least space between two names. */
export const readWeek = (page: Page) =>
  page.evaluate(() => {
    const table = document.querySelector<HTMLTableElement>('table[role="grid"]')!;
    const popup = document.querySelector('[data-slot$="-popup"]') ?? document.body;
    const { scrollWidth, clientWidth } = document.documentElement;
    const heads = [...table.querySelectorAll("th")];
    const words = heads.map((head) => {
      const text = document.createRange();
      text.selectNodeContents(head);
      return text.getBoundingClientRect();
    });
    return {
      names: heads.map((head) => head.textContent).join(" "),
      full: heads.map((head) => head.abbr).join(" "),
      pastMonth: table.offsetWidth - table.parentElement!.clientWidth,
      scrolls: Math.max(scrollWidth - clientWidth, popup.scrollWidth - popup.clientWidth),
      apart: Math.min(...words.slice(1).map((word, i) => word.left - words[i]!.right)),
    };
  });
