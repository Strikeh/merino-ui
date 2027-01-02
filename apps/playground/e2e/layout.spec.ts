import { expect, test, type Locator, type Page } from "@playwright/test";
import { openItem, settled } from "./helpers";

// Intent: the layout items behave in a real browser, where layout and pointers
// exist. jsdom cannot lay out a scroll area or drag a handle.

const sizesOf = (page: Page) =>
  page
    .locator('[data-slot="resizable-panels"]')
    .first()
    .locator('[data-slot="resizable-panel"]')
    .evaluateAll((panels) =>
      panels.map((panel) => Math.round(panel.getBoundingClientRect().width)),
    );

test("dragging a resizable handle moves it and resizes only its two neighbours", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openItem(page, "resizable-panels");
  const [folders, messages, preview] = await sizesOf(page);
  const thumb = page.locator('[data-slot="resizable-handle-thumb"]').first();
  const box = await thumb.boundingBox();
  if (!box) throw new Error("the handle has no box");
  const y = box.y + box.height / 2;
  const x = box.x + box.width / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let step = 1; step <= 10; step++) await page.mouse.move(x + step * 8, y);
  await page.mouse.up();
  const [foldersAfter, messagesAfter, previewAfter] = await sizesOf(page);
  expect(foldersAfter).toBeGreaterThan(folders ?? 0);
  expect(messagesAfter).toBeLessThan(messages ?? 0);
  expect(previewAfter).toBe(preview);
});

test("a resizable handle cannot be dragged below a panel's minimum", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openItem(page, "resizable-panels");
  const thumb = page.locator('[data-slot="resizable-handle-thumb"]').first();
  const box = await thumb.boundingBox();
  if (!box) throw new Error("the handle has no box");
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(box.x - 600, y, { steps: 10 });
  await page.mouse.up();
  await expect(thumb.locator("input")).toHaveAttribute("aria-valuenow", "15");
});

test("a scroll area shows its scrollbar while it scrolls and fades the edge with more to see", async ({
  page,
}) => {
  await openItem(page, "scroll-area");
  const area = page.locator('[data-slot="scroll-area"]').first();
  const bar = area.locator('[data-slot="scroll-area-scrollbar"]');
  const viewport = area.locator('[data-slot="scroll-area-viewport"]');
  await expect(bar).toHaveCSS("opacity", "0");
  await expect(viewport).toHaveAttribute("data-overflow-y-end", "");
  await expect(viewport).not.toHaveAttribute("data-overflow-y-start", "");
  await area.hover();
  await expect(bar).toHaveCSS("opacity", "1");
  await viewport.evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
  await expect(viewport).toHaveAttribute("data-overflow-y-start", "");
  await expect(viewport).not.toHaveAttribute("data-overflow-y-end", "");
});

type Recording = { transitioned: Set<string> };

/**
 * Records each property that starts a transition on the element itself. A read of getAnimations()
 * at one instant misses a fold that has not started yet or has already ended.
 */
const recordTransitions = (target: Locator) =>
  target.evaluate((el) => {
    const recording = el as typeof el & Recording;
    recording.transitioned = new Set();
    el.addEventListener("transitionrun", (event) => {
      if (event.target === el) recording.transitioned.add((event as TransitionEvent).propertyName);
    });
  });

/** The properties recorded since the last take, sorted; the next take starts empty. */
const takeTransitions = (target: Locator) =>
  target.evaluate((el) => {
    const recording = el as typeof el & Recording;
    const seen = [...recording.transitioned].sort();
    recording.transitioned.clear();
    return seen;
  });

// Intent (approved plan): a fold's height grows while its content fades and comes into place; with less
// motion the height is there at once, only the content fades in and closing is at once.
test("a collapsible folds its height, and with reduced motion only its content fades in", async ({
  page,
}) => {
  await openItem(page, "collapsible");
  const trigger = page.locator('[data-slot="collapsible-trigger"]').first();
  const panel = page.locator('[data-slot="collapsible-panel"]').first();
  const content = panel.locator('[data-slot="collapsible-content"] > *');
  await expect(panel).toHaveCSS("grid-template-rows", "0fr");
  await recordTransitions(panel);
  await recordTransitions(content);
  const moved = async () => ({
    panel: await takeTransitions(panel),
    content: await takeTransitions(content),
  });
  await trigger.click();
  // The panel turns open one frame after the click, once base-ui leaves its starting status; settled()
  // before that finds no fold yet and returns at once.
  await expect(panel).toHaveAttribute("data-state", "open");
  await settled(page);
  expect(await moved()).toEqual({
    panel: ["grid-template-rows"],
    content: ["opacity", "translate"],
  });
  await expect(panel).not.toHaveCSS("grid-template-rows", "0fr");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await trigger.click();
  await expect(panel).toHaveAttribute("data-state", "closed");
  await settled(page);
  expect(await moved()).toEqual({ panel: [], content: [] });
  await trigger.click();
  await expect(panel).toHaveAttribute("data-state", "open");
  await settled(page);
  expect(await moved()).toEqual({ panel: [], content: ["opacity"] });
});

/** Lines of text the panel has room for, read from its height and its own line height. */
const linesShown = (panel: Locator) =>
  panel.evaluate((el) =>
    Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)),
  );

/** The panel's height in each frame from before the action until the text is cut again, in tenths of a px. */
async function heightsWhile(panel: Locator, action: () => Promise<void>): Promise<number[]> {
  const heights = panel.evaluate(
    (el) =>
      new Promise<number[]>((resolve) => {
        const seen: number[] = [];
        let folding = false;
        const look = () => {
          seen.push(Math.round(el.getBoundingClientRect().height * 10) / 10);
          const cut = el.hasAttribute("data-clamped");
          folding ||= el.getAnimations().length > 0;
          if (folding && cut) resolve(seen);
          else requestAnimationFrame(look);
        };
        look();
      }),
  );
  await action();
  return heights;
}

test("Show more unfolds a text from its third line and Show less folds it back, and with reduced motion both jump", async ({
  page,
}) => {
  await openItem(page, "collapsible");
  const text = page.locator('[data-slot="collapsible"]', { hasText: "The cabin sleeps four" });
  const panel = text.locator('[data-slot="collapsible-panel"]');
  const content = text.locator('[data-slot="collapsible-content"]');
  await expect(panel).toHaveCSS("opacity", "1");
  expect(await linesShown(panel)).toBe(3);
  await expect(content).toHaveCSS("-webkit-line-clamp", "3");

  await recordTransitions(panel);
  await text.getByRole("button", { name: "Show more" }).click();
  await expect(panel).toHaveAttribute("data-state", "open");
  await settled(page);
  expect(await takeTransitions(panel)).toEqual(["grid-template-rows"]);
  const whole = await panel.locator("p").evaluate((p) => p.getBoundingClientRect().height);
  expect((await panel.boundingBox())?.height).toBeCloseTo(whole, 0);
  expect(await linesShown(panel)).toBeGreaterThan(3);
  await expect(content).toHaveCSS("-webkit-line-clamp", "none");

  const folding = await heightsWhile(panel, () =>
    text.getByRole("button", { name: "Show less" }).click(),
  );
  // Each frame is as tall as the one before or shorter: a cut made before the fold ends snaps to three
  // lines and grows back.
  expect(folding).toEqual([...folding].sort((a, b) => b - a));
  expect(new Set(folding).size, "the fold passes through heights in between").toBeGreaterThan(3);
  await expect(content).toHaveCSS("-webkit-line-clamp", "3");
  expect(await takeTransitions(panel)).toEqual(["grid-template-rows"]);
  expect(await linesShown(panel)).toBe(3);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await text.getByRole("button", { name: "Show more" }).click();
  await expect(text.getByRole("button", { name: "Show less" })).toBeVisible();
  expect(await linesShown(panel)).toBeGreaterThan(3);
  await text.getByRole("button", { name: "Show less" }).click();
  await expect(content).toHaveCSS("-webkit-line-clamp", "3");
  expect(await linesShown(panel)).toBe(3);
  expect(await takeTransitions(panel)).toEqual([]);
});
