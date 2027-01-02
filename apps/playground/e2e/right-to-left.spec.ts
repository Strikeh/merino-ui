import { expect, test, type Page } from "@playwright/test";
import {
  arrowsPoint,
  comesInFrom,
  endAndHomeShowTheText,
  leftToRightAllTheSame,
  middleOf,
  moments,
  openRightToLeft,
  pointsTo,
} from "./right-to-left";
import { openItem } from "./helpers";

// Intent: on a page that only says dir="rtl", a slider counts from the right, so its thumb stands there, goes
// along with the pointer from where it was, and moves the way an arrow key points. Base UI does not read
// dir, and jsdom has no layout, so only a browser shows whether the two agree.
const controls = [
  {
    item: "slider",
    part: "slider",
    name: "Volume",
    values: ["40", "50", "49"],
    at: [0.6, 0.5, 0.51],
  },
  {
    item: "slider",
    part: "slider",
    name: "Minimum price",
    values: ["20", "30", "29"],
    at: [0.8, 0.7, 0.71],
  },
  {
    item: "slider",
    part: "slider",
    name: "Maximum price",
    values: ["70", "80", "79"],
    at: [0.3, 0.2, 0.21],
  },
  {
    item: "resizable-panels",
    part: "resizable-handle",
    name: "Resize Folders and Messages",
    values: ["25", "35", "34"],
    at: [0.75, 0.65, 0.66],
  },
  {
    item: "resizable-panels",
    part: "resizable-handle",
    name: "Resize Messages and Preview",
    values: ["70", "80", "79"],
    at: [0.3, 0.2, 0.21],
  },
];

// Intent: the second item of a row stands to the left of the first here, and an arrow key goes to the one
// on its own side.
const rows = [
  { item: "tabs", part: "tabs-list", role: "tab", names: ["Overview", "Activity", "Members"] },
  { item: "toggle", part: "toggle-group", role: "button", names: ["Left", "Center", "Right"] },
  { item: "toolbar", part: "toolbar", role: "button", names: ["Undo", "Redo", "Style guide"] },
  {
    item: "navigation-menu",
    part: "navigation-menu-list",
    role: "button",
    names: ["Products", "Resources", "Pricing"],
  },
] as const;

// The distance of each thumb of Switch's demo to the left and the right edge of its track. A track is 32 px
// wide and a thumb 12 px, 3 px from the edge it rests at.
const thumbGaps = (page: Page) =>
  page.locator('[data-slot="switch"]').evaluateAll((tracks) =>
    tracks.map((track) => {
      const room = track.getBoundingClientRect();
      const thumb = track.querySelector<HTMLElement>('[data-slot="switch-thumb"]')!;
      // The thumb's box, not what is drawn: a switch that is off draws its dot smaller than its box.
      const drawn = thumb.getBoundingClientRect();
      const left = (drawn.left + drawn.right - thumb.offsetWidth) / 2 - room.left;
      return { on: track.ariaChecked, left, right: room.width - left - thumb.offsetWidth };
    }),
  );
const demoStates = ["true", "false", "false", "true", "true"];
const turnedGaps = demoStates.map((on) =>
  on === "true" ? { on, left: 3, right: 17 } : { on, left: 17, right: 3 },
);
const straightGaps = demoStates.map((on) =>
  on === "true" ? { on, left: 17, right: 3 } : { on, left: 3, right: 17 },
);

// The room between the ends of the track and the bar that slides over it, below 0 once the bar is past that
// end: at the first and at the last moment of the bar's loop.
const loopEnds = (page: Page) =>
  page
    .locator('[data-shape="bar"] [data-slot="progress-indicator"][data-indeterminate]')
    .evaluate((bar) => {
      const slide = bar.getAnimations()[0]!;
      const length = Number(slide.effect!.getTiming().duration);
      slide.pause();
      return [0, length - 0.001].map((time) => {
        slide.currentTime = time;
        const room = bar.parentElement!.getBoundingClientRect();
        const { left, right, width } = bar.getBoundingClientRect();
        return { left: left - room.left, right: room.right - right, width };
      });
    });

const stepComesFrom = async (page: Page, button: "Next" | "Back") => {
  await page.getByRole("button", { name: button }).click();
  const direction = button === "Next" ? "forward" : "back";
  return comesInFrom(page.locator(`[data-merino-step][data-direction="${direction}"]`));
};

// Intent: the arrow of something closed points into the page, the way its text reads, and that of something
// open points down at what it shows.
const folds = [
  {
    item: "collapsible",
    row: '[data-slot="collapsible-trigger"]:has-text("Advanced options")',
    icon: "svg",
  },
  {
    item: "tree-view",
    row: '[data-slot="tree-view-row"]:has-text("Bolt")',
    icon: '[data-slot="tree-view-chevron"]',
  },
];

for (const [where, turn] of Object.entries(leftToRightAllTheSame))
  for (const { item, row, icon } of folds)
    test(`${item}: its arrow points right and then down on ${where}`, async ({ page }) => {
      await openItem(page, item, { motion: "reduced" });
      await page.evaluate(turn);
      const arrow = page.locator(row).locator(icon);
      expect(await pointsTo(arrow)).toBe("right");
      await page.locator(row).click();
      await expect.poll(() => pointsTo(arrow)).toBe("down");
    });

for (const moment of moments)
  test.describe(`a page turned right to left ${moment}`, () => {
    for (const { item, row, icon } of folds)
      test(`${item}: its arrow points left, and down once open`, async ({ page }) => {
        await openRightToLeft(page, item, moment);
        const arrow = page.locator(row).locator(icon);
        await expect.poll(() => pointsTo(arrow)).toBe("left");
        await page.locator(row).click();
        await expect.poll(() => pointsTo(arrow)).toBe("down");
        await page.locator(row).click();
        await expect.poll(() => pointsTo(arrow)).toBe("left");
      });

    for (const { item, part, name, values, at } of controls)
      test(`"${name}" follows the pointer and the arrow keys`, async ({ page }) => {
        await openRightToLeft(page, item, moment);
        const slider = page.getByRole("slider", { name });
        const thumb = page.locator(`[data-slot="${part}-thumb"]`).filter({ has: slider });
        const track = (await page
          .locator(`[data-slot="${part}-track"]`)
          .filter({ has: slider })
          .boundingBox())!;
        const stands = async (step: 0 | 1 | 2) => {
          await expect(slider).toHaveAttribute("aria-valuenow", values[step]!);
          expect(((await middleOf(thumb)).x - track.x) / track.width).toBeCloseTo(at[step]!, 2);
        };
        await stands(0);

        const from = await middleOf(thumb);
        await page.mouse.move(from.x + 3, from.y);
        await page.mouse.down();
        await page.mouse.move(from.x + 3 - track.width / 10, from.y, { steps: 6 });
        await page.mouse.up();
        await stands(1);

        await page.keyboard.press("ArrowRight");
        await stands(2);
      });

    for (const { item, name, raised } of [
      { item: "slider", name: "Vertical slider", raised: "61" },
      { item: "resizable-panels", name: "Resize Editor and Console", raised: "41" },
    ])
      test(`"${name}" stands upright, so its arrow keys stay as they were`, async ({ page }) => {
        await openRightToLeft(page, item, moment);
        const slider = page.getByRole("slider", { name });
        await slider.focus();
        await page.keyboard.press("ArrowRight");
        await expect(slider).toHaveAttribute("aria-valuenow", raised);
      });

    // Intent: End shows the end of a text too long for its field, and Home shows the start again.
    for (const item of ["combobox", "time-field"])
      test(`${item}: End and Home show the end and the start of a long text`, async ({ page }) => {
        await openRightToLeft(page, item, moment);
        await endAndHomeShowTheText(page.locator(`[data-slot="${item}-input"]`).first());
      });

    for (const { item, part, role, names } of rows)
      test(`${item}: focus goes the way the arrow points`, async ({ page }) => {
        await openRightToLeft(page, item, moment);
        const row = page.locator(`[data-slot="${part}"]`).first();
        const [right, from, left] = names.map((name) =>
          // A link can stand among the buttons.
          row.getByRole(role, { name }).or(row.getByRole("link", { name })),
        );
        await arrowsPoint(page, { from: from!, right: right!, left: left! });
      });

    test("navigation-menu: focus goes the way the arrow points in its panel too", async ({
      page,
    }) => {
      await openRightToLeft(page, "navigation-menu", moment);
      await page.getByRole("button", { name: "Products" }).click();
      const first = page.getByRole("link", { name: "Invoicing" });
      const second = page.getByRole("link", { name: "Expenses" });
      await first.focus();
      await page.keyboard.press("ArrowLeft");
      await expect(second).toBeFocused();
      expect((await middleOf(second)).x).toBeLessThan((await middleOf(first)).x);
      await page.keyboard.press("ArrowRight");
      await expect(first).toBeFocused();
    });

    // Intent: the thumb of a switch that is on stands inside its track at the left end, where the page reads
    // towards, and that of one that is off at the right end.
    test("switch: the thumb stands at the end its state reads towards", async ({ page }) => {
      await openRightToLeft(page, "switch", moment);
      await expect.poll(() => thumbGaps(page)).toEqual(turnedGaps);
    });

    test("progress: the bar of unknown length crosses the track from right to left", async ({
      page,
    }) => {
      await openRightToLeft(page, "progress", moment, "full");
      const [start, end] = await loopEnds(page);
      expect(start!.right).toBeCloseTo(-start!.width, 0);
      expect(end!.left).toBeCloseTo(-end!.width, 0);
    });

    test("step-forward-back: the next step comes from the left, the previous from the right", async ({
      page,
    }) => {
      await openRightToLeft(page, "step-forward-back", moment, "full");
      expect(await stepComesFrom(page, "Next")).toBeCloseTo(-16);
      expect(await stepComesFrom(page, "Back")).toBeCloseTo(16);
    });

    // Intent: the toasts stand at the left, so a swipe puts one away to the left and not across the page.
    test("toast: a swipe towards its edge puts it away", async ({ page }) => {
      await openRightToLeft(page, "toast", moment);
      await page.getByRole("button", { name: "Show neutral toast" }).click();
      const toast = page.locator('[data-slot="toast"]');
      const swipe = async (by: number) => {
        const { x, y } = await middleOf(toast.getByText("Draft saved"));
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + by, y, { steps: 10 });
        await page.mouse.up();
        await expect(toast.and(page.locator("[data-swiping]"))).toHaveCount(0);
      };
      await swipe(150);
      await expect(toast).toHaveAttribute("data-state", "open");
      await swipe(-150);
      await expect(toast).toHaveCount(0);
    });

    // Intent: digits read from left to right in Arabic and Hebrew too, so the boxes show the code as the
    // message that brought it does. They still stand under their label, at the right of the page.
    test("code-field: the code reads from left to right under its label", async ({ page }) => {
      await openRightToLeft(page, "code-field", moment);
      const field = page.locator('[data-slot="code-field"]').filter({ hasText: "Backup code" });
      const boxes = field.locator('[data-slot="code-field-box"]');
      const drawn = await boxes.evaluateAll((all) =>
        (all as HTMLInputElement[])
          .map((box) => ({ left: box.getBoundingClientRect().left, value: box.value }))
          .sort((a, b) => a.left - b.left)
          .map(({ value }) => value)
          .join(""),
      );
      expect(drawn).toBe("482915");
      const room = (await field.boundingBox())!;
      const last = (await boxes.last().boundingBox())!;
      expect(last.x + last.width).toBeCloseTo(room.x + room.width, 0);

      const [left, from, right] = [boxes.nth(1), boxes.nth(2), boxes.nth(3)];
      await arrowsPoint(page, { from, right, left });
    });

    // Intent: a nested menu opens to the left, where its row's chevron points, with the arrow key that
    // points there, and the other key goes back.
    for (const item of ["dropdown-menu", "context-menu"])
      test(`${item}: a nested menu opens and closes the way the arrow points`, async ({ page }) => {
        await openRightToLeft(page, item, moment);
        await page
          .locator(`[data-slot="${item}-trigger"]`)
          .first()
          .click({ button: item === "context-menu" ? "right" : "left" });
        const menus = page.getByRole("menu");
        const row = page.locator(`[data-slot="${item}-sub-trigger"]`);
        await row.focus();
        await page.keyboard.press("ArrowRight");
        await expect(row).toHaveAttribute("aria-expanded", "false");
        await page.keyboard.press("ArrowLeft");
        await expect(menus).toHaveCount(2);
        await expect(menus.nth(1)).toBeVisible();
        expect((await middleOf(menus.nth(1))).x).toBeLessThan((await middleOf(menus.nth(0))).x);
        await page.keyboard.press("ArrowRight");
        await expect(menus).toHaveCount(1);
        await expect(row).toBeFocused();
      });

    // Intent: what is still hidden lies to the left, so the thumb starts at the right end of its bar,
    // follows the pointer to the left, and the edge fades on the left.
    test("scroll-area: the sideways thumb and fade follow the content", async ({ page }) => {
      await page.setViewportSize({ width: 420, height: 800 });
      await openRightToLeft(page, "scroll-area", moment);
      const area = page.locator('[data-slot="scroll-area"][data-orientation="horizontal"]');
      const viewport = area.locator('[data-slot="scroll-area-viewport"]');
      const thumb = area.locator('[data-slot="scroll-area-thumb"]');
      const bar = (await area.locator('[data-slot="scroll-area-scrollbar"]').boundingBox())!;
      const start = (await thumb.boundingBox())!;
      // 6 px keeps the thumb clear of the card's round corner.
      expect(start.x + start.width).toBeCloseTo(bar.x + bar.width - 6, 0);
      await expect(viewport).toHaveCSS("mask-image", /to left/);

      const from = await middleOf(thumb);
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.mouse.move(from.x - 40, from.y, { steps: 4 });
      await page.mouse.up();
      expect((await middleOf(thumb)).x).toBeCloseTo(from.x - 40, 0);
      expect(await viewport.evaluate((element) => element.scrollLeft)).toBeLessThan(-20);
    });
  });

// Intent: a switch follows the part of the page it stands in, not the page around that part, and not the
// language: a page in Hebrew that does not say dir="rtl" is laid out from left to right.
for (const { where, html, root, gaps } of [
  { where: "a left-to-right page", html: {}, root: {}, gaps: straightGaps },
  {
    where: "a left-to-right part of a right-to-left page",
    html: { dir: "rtl" },
    root: { dir: "ltr" },
    gaps: straightGaps,
  },
  {
    where: "a right-to-left part of a left-to-right page",
    html: { dir: "ltr" },
    root: { dir: "rtl" },
    gaps: turnedGaps,
  },
  {
    where: "a page in Hebrew laid out from left to right",
    html: { lang: "he" },
    root: {},
    gaps: straightGaps,
  },
])
  test(`switch: the thumb stands inside its track on ${where}`, async ({ page }) => {
    await openItem(page, "switch", { motion: "reduced" });
    await page.evaluate(
      ([html, root]) => {
        Object.assign(document.documentElement, html);
        Object.assign(document.getElementById("root")!, root);
      },
      [html, root],
    );
    await expect.poll(() => thumbGaps(page)).toEqual(gaps);
  });

test("progress and step-forward-back go from left to right in such a part of a right-to-left page", async ({
  page,
}) => {
  const turn = () =>
    page.evaluate(() => {
      document.documentElement.dir = "rtl";
      document.getElementById("root")!.dir = "ltr";
    });
  await openItem(page, "progress", { motion: "full" });
  await turn();
  const [start, end] = await loopEnds(page);
  expect(start!.left).toBeCloseTo(-start!.width, 0);
  expect(end!.right).toBeCloseTo(-end!.width, 0);

  await openItem(page, "step-forward-back", { motion: "full" });
  await turn();
  expect(await stepComesFrom(page, "Next")).toBeCloseTo(16);
  expect(await stepComesFrom(page, "Back")).toBeCloseTo(-16);
});
