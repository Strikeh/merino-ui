import { expect, test, type Page } from "@playwright/test";
import { drawnText, fill, openItem, settled } from "./helpers";

const type = (password: string) => (page: Page) =>
  page.getByLabel("New password").first().fill(password);

const lines = [
  {
    item: "combobox",
    row: '[data-slot="combobox-empty"]',
    act: fill("Country", "zzz"),
    line: "No results found.",
  },
  {
    item: "date-picker",
    row: '[data-slot="date-picker-error"]',
    act: fill("Start date", "soon", "Tab"),
    line: "Enter a date such as 21/12/2026.",
  },
  { item: "meter", row: '[data-slot="meter-value"]', line: "7.2 of 10 GB" },
  { item: "meter", row: '[data-slot="meter-legend"] li > :last-child', line: "4.8 GB" },
  {
    item: "password-field",
    row: '[data-slot="password-field-rule"]',
    line: "12 characters or more",
  },
  {
    item: "password-field",
    row: '[data-slot="password-field-hint"]',
    act: type(""),
    line: "Use 12 characters or more.",
  },
  {
    item: "short-read",
    row: '[data-slot="short-read-end"] > span',
    line: "Left out: 2 sentences, 2 list items, and 1 picture, about 30 seconds more.",
  },
  // The number is a row of rolling digits here, so it is a box and not a character of the line.
  {
    item: "password-field",
    row: '[data-slot="password-field-hint"]',
    act: type("ab"),
    line: "10 more characters",
  },
  {
    item: "rating-badge",
    row: '[data-slot="rating-badge-description"]',
    line: "2,000+ reviews",
  },
  {
    item: "time-field",
    row: '[data-slot="time-field-empty"]',
    act: fill("Start time", "99"),
    line: "No matching time.",
  },
  {
    item: "time-field",
    row: '[data-slot="time-field-error"]',
    act: fill("Start time", "soon", "Enter"),
    line: "Enter a time such as 09:30.",
  },
];

// Intent: these lines are English, so on an Arabic or Hebrew page they still read from their first word
// to their full stop. The page's own direction would put an opening number last and a closing full stop
// first.
for (const { item, row, act, line } of lines)
  for (const direction of ["ltr", "rtl"])
    test(`${item} draws "${line}" in reading order on a ${direction} page`, async ({ page }) => {
      await openItem(page, item);
      await page.evaluate((dir) => document.documentElement.setAttribute("dir", dir), direction);
      await act?.(page);
      await settled(page);
      await expect.poll(() => drawnText(page.locator(row).first())).toBe(line);
    });
