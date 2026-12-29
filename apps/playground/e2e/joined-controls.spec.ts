import { expect, test, type Page } from "@playwright/test";
import { cornersIn, openItem, settled, themes } from "./helpers";

// Intent: controls that share one frame read as one shape. The parts at the ends follow the frame's
// rounded corners, whatever part stands there, corners between two parts are square, and the lines
// between the parts have the frame's own colour once the frame is drawn for more contrast. A toggle
// group is a bar instead: each of its pieces turns by the base corner less the bar's 3 px, never
// under 2 px (docs/tokens.md, The soft style). Only a browser decides which of the group's and the
// part's own radius rules wins.

async function openAt(
  page: Page,
  id: string,
  theme: string,
  radius: string,
  dir = "ltr",
): Promise<void> {
  await page.goto(`/?item=${id}&bare=1&theme=${theme}&radius=${radius}`);
  await page.waitForSelector("html[data-ready]");
  await page.evaluate((dir) => (document.documentElement.dir = dir), dir);
  await settled(page);
}

const cornersOf = (page: Page, name: string) => cornersIn(page.getByRole("group", { name }));

const square = [0, 0, 0, 0];

// The frame's border is 1 px wide, so a part inside it turns 1 px tighter than the frame.
const steps = [
  { radius: "0", inner: 0, piece: 0 },
  { radius: "1", inner: 0, piece: 2 },
  { radius: "7", inner: 6, piece: 4 },
  { radius: "16", inner: 15, piece: 13 },
  { radius: "24", inner: 23, piece: 21 },
];

for (const theme of themes) {
  for (const { radius, inner, piece } of steps) {
    const left = [inner, 0, 0, inner];
    const right = [0, inner, inner, 0];
    const top = [inner, inner, 0, 0];
    const bottom = [0, 0, inner, inner];

    test(`button group, ${theme} at radius ${radius}: the ends follow the frame`, async ({
      page,
    }) => {
      await openAt(page, "button-group", theme, radius);
      expect(await cornersOf(page, "Time range")).toEqual([left, square, right]);
      expect(await cornersOf(page, "Page size")).toEqual([left, square, square, right]);
      expect(await cornersOf(page, "Review decision")).toEqual([left, right]);
      expect(await cornersOf(page, "Zoom")).toEqual([top, square, bottom]);
    });

    test(`toggle group, ${theme} at radius ${radius}: each piece turns inside the bar`, async ({
      page,
    }) => {
      await openAt(page, "toggle", theme, radius);
      const round = [piece, piece, piece, piece];
      expect(await cornersOf(page, "Text alignment")).toEqual([round, round, round]);
      expect(await cornersOf(page, "Shown layers")).toEqual([round, round, round]);
    });

    test(`number field, ${theme} at radius ${radius}: the ends follow the frame`, async ({
      page,
    }) => {
      await openAt(page, "number-field", theme, radius);
      const withoutUnit = page.locator('[data-slot="number-field-group"]').nth(1);
      expect(await cornersIn(withoutUnit)).toEqual([left, square, right]);
    });
  }
}

test("on a right-to-left page the first button rounds the right end", async ({ page }) => {
  await openAt(page, "button-group", "light", "7", "rtl");
  expect(await cornersOf(page, "Time range")).toEqual([[0, 6, 6, 0], square, [6, 0, 0, 6]]);
  expect(await cornersOf(page, "Zoom")).toEqual([[6, 6, 0, 0], square, [0, 0, 6, 6]]);
});

test("an open menu's focus guards beside an end button leave its corners round", async ({
  page,
}) => {
  await openAt(page, "button-group", "light", "7");
  await page.getByRole("group", { name: "Time range" }).evaluate((group) => {
    for (const end of [group.firstElementChild!, group.lastElementChild!]) {
      end.before(document.createElement("span"));
      end.after(document.createElement("span"));
    }
  });
  expect(await cornersOf(page, "Time range")).toEqual([[6, 0, 0, 6], square, [0, 6, 6, 0]]);
});

interface Joined {
  id: string;
  frame: string;
  /** The lines between the parts: elements of their own, or one edge of a part. */
  lines: string;
  edge: "backgroundColor" | "borderInlineStartColor" | "borderInlineEndColor";
}

const joined: Joined[] = [
  {
    id: "button-group",
    frame: '[data-slot="button-group"][data-attached]',
    lines: '[data-slot="button-group-divider"]',
    edge: "backgroundColor",
  },
  {
    id: "toggle",
    frame: '[data-slot="toggle-group"]',
    lines: '[data-slot="toggle-group-divider"]',
    edge: "backgroundColor",
  },
  {
    id: "split-button",
    frame: '[data-slot="split-button"][data-variant="secondary"]',
    lines: '[data-slot="split-button-divider"]',
    edge: "backgroundColor",
  },
  {
    id: "toolbar",
    frame: '[data-slot="toolbar"][data-look="inline"]',
    lines: '[data-slot="toolbar-separator"]',
    edge: "backgroundColor",
  },
  {
    id: "number-field",
    frame: '[data-slot="number-field-group"]',
    lines: '[data-slot="number-field-decrement"]',
    edge: "borderInlineEndColor",
  },
  {
    id: "number-field",
    frame: '[data-slot="number-field-group"]',
    lines: '[data-slot="number-field-increment"]',
    edge: "borderInlineStartColor",
  },
];

for (const { id, frame, lines, edge } of joined) {
  for (const theme of themes) {
    test(`${id}, ${theme}: every ${lines} has its frame's colour`, async ({ page }) => {
      await page.emulateMedia({ contrast: "more" });
      await openItem(page, id, { theme });
      await settled(page);
      const pairs = await page.locator(frame).evaluateAll(
        (frames, { lines, edge }) =>
          frames.flatMap((frame) =>
            [...frame.querySelectorAll(lines)].map((line) => ({
              line: getComputedStyle(line)[edge],
              frame: getComputedStyle(frame).borderTopColor,
            })),
          ),
        { lines, edge },
      );
      expect(pairs.length).toBeGreaterThan(0);
      for (const pair of pairs) expect(pair.line).toBe(pair.frame);
    });
  }
}
