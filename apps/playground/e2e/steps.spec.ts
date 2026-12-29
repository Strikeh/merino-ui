import { expect, test, type Page } from "@playwright/test";
import { openItem } from "./helpers";

// Intent: in a row of steps two neighbouring labels never read as one word, however little room the row
// has. On the docs site Workspace and Invite team stood 1.9 px apart, and ran into each other on a 320 px
// phone. Only a browser lays this out.

/** The row in a holder of `width`: the free room between neighbouring labels, each label's lines, the shortest line between two numbers and how far the row runs past the holder. */
const readRow = (page: Page, width: string) =>
  page
    .locator('[data-slot="steps"][data-orientation="horizontal"]')
    .first()
    .evaluate((row, width) => {
      const holder = document.createElement("div");
      holder.style.width = width;
      row.before(holder);
      holder.append(row);
      const words = [
        ...row.querySelectorAll('[data-slot="steps-label"], [data-slot="steps-link"]'),
      ].map((label) => {
        const range = document.createRange();
        range.selectNodeContents(label.firstChild!);
        const { left, right } = range.getBoundingClientRect();
        return { left, right, lines: range.getClientRects().length };
      });
      const connectors = [...row.querySelectorAll('[data-slot="steps-connector"]')];
      return {
        gaps: words.slice(1).map(({ left }, n) => Math.round(left - words[n]!.right)),
        lines: words.map(({ lines }) => lines),
        shortestConnector: Math.round(
          Math.min(...connectors.map((line) => line.getBoundingClientRect().width)),
        ),
        pastTheHolder: Math.max(
          0,
          Math.round(words.at(-1)!.right - holder.getBoundingClientRect().right),
        ),
      };
    }, width);

test("a row as narrow as its own labels keeps 12 px between them", async ({ page }) => {
  await openItem(page, "steps", { example: "with-buttons" });
  expect(await readRow(page, "max-content")).toEqual({
    gaps: [12, 12],
    lines: [1, 1, 1],
    shortestConnector: 23,
    pastTheHolder: 0,
  });
});

test("with less room than that the last label wraps and none runs into the next", async ({
  page,
}) => {
  await openItem(page, "steps", { example: "with-buttons" });
  const row = await readRow(page, "230px");
  expect(row).toMatchObject({ gaps: [12, 12], lines: [1, 1, 2], pastTheHolder: 0 });
});

test("a short label leaves its step a line to the next one", async ({ page }) => {
  await openItem(page, "steps", { example: "with-error" });
  // Payment and Confirm leave Plan 55 px here, 11 of them for the line.
  expect(await readRow(page, "190px")).toMatchObject({ shortestConnector: 16, pastTheHolder: 0 });
});

test("with room to spare the steps before the last take equal shares", async ({ page }) => {
  await openItem(page, "steps");
  const row = await readRow(page, "600px");
  const starts = await page
    .locator('[data-slot="steps"][data-orientation="horizontal"] [data-slot="steps-item"]')
    .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().left));
  expect(row.pastTheHolder).toBe(0);
  expect(Math.round(starts[1]! - starts[0]!)).toBe(Math.round(starts[2]! - starts[1]!));
});
