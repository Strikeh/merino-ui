import { expect, test, type Page } from "@playwright/test";
import { openItem, settled } from "./helpers";
import { slowDown } from "./item-motion";
import {
  atRest,
  closedTrigger,
  drift,
  turnGap,
  pressBack,
  folding,
  height,
  hold,
  seek,
  shorten,
  shortClose,
  shortOpen,
} from "./fold-helpers";

// Intent (request): what is clicked open opens gradually, the accordion and every other part that folds.
// The times are the approved ones: a short panel opens in 360 ms and closes in 240 ms, a tall one takes
// up to 1.4 times that; with less motion the height is there at once and only the content fades, 120 ms.

/** The times of the heights and chevrons now moving. */
const swapping = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .filter(
        (a): a is CSSTransition =>
          a instanceof CSSTransition &&
          ["grid-template-rows", "rotate"].includes(a.transitionProperty),
      )
      .map((a) => Math.round(Number(a.effect!.getTiming().duration))),
  );

const accordion = '[data-slot="accordion"]';
const panel = '[data-slot="accordion-panel"]';

test("an accordion panel is partly open half of the time later", async ({ page }) => {
  await openItem(page, "accordion");
  await slowDown(page);
  await page.getByRole("button", { name: "Shipping and delivery" }).click();
  await hold(page);
  await seek(page, 180);
  const half = await height(page, panel);
  await seek(page, 360);
  const full = await height(page, panel);
  expect(full).toBeGreaterThan(30);
  expect(half).toBeGreaterThan(4);
  expect(half).toBeLessThan(full - 2);
});

for (const mode of [
  { label: "the system's reduced motion", system: "reduce", motion: undefined },
  { label: 'data-motion="reduced"', system: "no-preference", motion: "reduced" },
] as const) {
  test(`with ${mode.label} an accordion panel is fully open in the first frame and closes at once`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: mode.system });
    await openItem(page, "accordion", { motion: mode.motion });
    await slowDown(page);
    const trigger = page.getByRole("button", { name: "Shipping and delivery" });
    await trigger.click();
    await page.waitForFunction(() => document.getAnimations().length > 0);
    const first = await page.evaluate((selector) => {
      for (const animation of document.getAnimations()) {
        animation.pause();
        animation.currentTime = 0;
      }
      const shown = document.querySelector(selector)!;
      return {
        height: shown.getBoundingClientRect().height,
        content: shown.querySelector('[data-slot="accordion-content"]')!.scrollHeight,
        // The trigger's own hover colour moves too; only the panel is asked about.
        moving: shown.getAnimations({ subtree: true }).map((a) => ({
          property: (a as CSSTransition).transitionProperty,
          duration: Number(a.effect!.getTiming().duration),
        })),
      };
    }, panel);
    expect(Math.abs(first.height - first.content)).toBeLessThan(1);
    expect(first.moving).toEqual([{ property: "opacity", duration: 120 }]);
    await page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
    await trigger.click();
    await expect(page.locator(panel)).toHaveCount(0);
  });
}

test("a press halfway turns a panel back from where it is", async ({ page }) => {
  await openItem(page, "accordion");
  await slowDown(page);
  const trigger = page.getByRole("button", { name: "Shipping and delivery" });
  await trigger.click();
  await hold(page);
  await seek(page, 90);
  const reached = await height(page, panel);
  expect(reached).toBeGreaterThan(4);
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await hold(page);
  await seek(page, 0);
  expect(Math.abs((await height(page, panel)) - reached)).toBeLessThan(2);
  // A reversed transition lasts only as long as the way already travelled, here about half of 240 ms;
  // seeking past its end lets the panel unmount before it is read.
  await seek(page, 60);
  expect(await height(page, panel)).toBeLessThan(reached);
});

test("one panel closing for another opens on the same time, so what is below does not jump", async ({
  page,
}) => {
  await openItem(page, "accordion");
  await page.getByRole("button", { name: "Shipping and delivery" }).click();
  await settled(page);
  const before = await height(page, accordion);
  await slowDown(page);
  await page.getByRole("button", { name: "Returns" }).click();
  await expect(page.locator(panel)).toHaveCount(2);
  const running = await hold(page);
  expect(running.filter((a) => a.property === "grid-template-rows").map((a) => a.duration)).toEqual(
    [360, 360],
  );
  const heights: number[] = [];
  for (let ms = 0; ms <= 360; ms += 36) {
    await seek(page, Math.min(ms, 359.9));
    heights.push(await height(page, accordion));
  }
  expect(Math.abs(heights[0]! - before)).toBeLessThan(1);
  // Shipping is the longer answer: the accordion only ever gets shorter on the way.
  expect(before - heights.at(-1)!).toBeGreaterThan(10);
  for (let i = 1; i < heights.length; i++)
    expect(heights[i]!).toBeLessThanOrEqual(heights[i - 1]! + 0.5);
});

test("a match revealed by the browser is whole in the first frame", async ({ page }) => {
  await openItem(page, "accordion", { example: "page-search" });
  await slowDown(page);
  // The find bar cannot be driven; a jump to an address inside a panel reveals it the same way.
  // A wait a theme sets must not hold the match back either.
  await page.addStyleTag({
    content: '[data-slot="accordion-panel"] { --merino-fold-wait: 400ms; }',
  });
  // A time of the panel's own, which the reveal borrows and has to give back.
  const panelTime = () =>
    page
      .locator('[data-slot="accordion-panel"]')
      .first()
      .evaluate((element) => element.style.getPropertyValue("--merino-open-fold-time"));
  await page
    .locator('[data-slot="accordion-content"]')
    .first()
    .evaluate((element) =>
      element
        .closest<HTMLElement>('[data-slot="accordion-panel"]')!
        .style.setProperty("--merino-open-fold-time", "700ms"),
    );
  const first = await page.evaluate(
    () =>
      new Promise<{ shown: number; whole: number; opacity: string }>((resolve) => {
        const content = document.querySelector('[data-slot="accordion-content"]')!;
        content.id = "found";
        const panel = content.closest('[data-slot="accordion-panel"]')!;
        const read = () => {
          if (panel.hasAttribute("hidden")) return requestAnimationFrame(read);
          resolve({
            shown: panel.getBoundingClientRect().height,
            whole: content.scrollHeight,
            opacity: getComputedStyle(content).opacity,
          });
        };
        location.hash = "found";
        requestAnimationFrame(read);
      }),
  );
  expect(first.whole).toBeGreaterThan(20);
  expect(Math.abs(first.shown - first.whole)).toBeLessThan(1);
  expect(first.opacity).toBe("1");
  const trigger = page.getByRole("button", { name: "How do I export my contacts?" });
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect.poll(panelTime).toBe("700ms");
});

test("show more unfolds from the clamped lines, which never fade", async ({ page }) => {
  await openItem(page, "collapsible", { example: "show-more-text" });
  const clamped = '[data-slot="collapsible-panel"]';
  await settled(page);
  const before = await height(page, clamped);
  expect(before).toBeGreaterThan(30);
  await slowDown(page);
  await page.getByRole("button", { name: "Show more" }).click();
  const running = await hold(page);
  expect(running.filter((a) => a.property === "opacity")).toEqual([]);
  await seek(page, 90);
  const part = await height(page, clamped);
  await expect(page.locator('[data-slot="collapsible-content"]')).toHaveCSS("opacity", "1");
  await seek(page, 600);
  const full = await height(page, clamped);
  expect(part).toBeGreaterThan(before + 2);
  expect(part).toBeLessThan(full - 2);
});

// Each part that folds, on its own demo, open and closed again, on the approved times of a short panel.
for (const id of ["accordion", "collapsible", "tree-view", "answer-feedback"]) {
  test(`${id} rests on arrival, then opens and closes on the fold's times`, async ({ page }) => {
    await slowDown(page);
    await openItem(page, id);
    expect(await atRest(page)).toEqual([]);
    await shorten(page);
    const trigger = await closedTrigger(page).elementHandle();
    const turns = id !== "answer-feedback";
    await trigger.click();
    expect(await folding(page, trigger)).toEqual({ ...shortOpen, ...(turns && { rotate: 360 }) });
    await trigger.click();
    expect(await folding(page, trigger)).toEqual({ ...shortClose, ...(turns && { rotate: 240 }) });
  });
}

// The approved plan: up to 96 px the base time, evenly up to 1.4 times it at 480 px.
for (const [tall, open, close] of [
  [60, 360, 240],
  [288, 432, 288],
  [480, 504, 336],
] as const) {
  test(`a panel ${tall} px tall opens in ${open} ms and closes in ${close} ms`, async ({
    page,
  }) => {
    await openItem(page, "accordion");
    await page.addStyleTag({
      content: `[data-slot="accordion-content"] { height: ${tall}px; padding-block: 0; overflow: hidden; }`,
    });
    await slowDown(page);
    const trigger = await closedTrigger(page).elementHandle();
    await trigger.click();
    const opening = await folding(page, trigger);
    expect([opening["grid-template-rows"], opening.rotate]).toEqual([open, open]);
    await trigger.click();
    const closing = await folding(page, trigger);
    expect([closing["grid-template-rows"], closing.rotate]).toEqual([close, close]);
  });
}

// The approved plan: when one panel closes because another opens, both take the opening one's time.
test("a swap between a short and a tall panel keeps both heights and chevrons in step", async ({
  page,
}) => {
  await openItem(page, "accordion");
  const content = (item: number) =>
    `[data-slot="accordion-item"]:nth-child(${item}) [data-slot="accordion-content"]`;
  await page.addStyleTag({
    content: `${content(1)}, ${content(2)} { padding-block: 0; overflow: hidden; } ${content(1)} { height: 60px; } ${content(2)} { height: 480px; }`,
  });
  const trigger = (item: number) => page.locator('[data-slot="accordion-trigger"]').nth(item - 1);
  const finish = () => page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
  await trigger(1).click();
  await expect(trigger(1)).toHaveAttribute("aria-expanded", "true");
  await settled(page);
  for (const [item, time] of [
    [2, 504],
    [1, 360],
  ] as const) {
    await slowDown(page);
    await trigger(item).click();
    await expect.poll(async () => (await swapping(page)).length).toBe(4);
    expect(await swapping(page)).toEqual([time, time, time, time]);
    await finish();
    await expect(page.locator(panel)).toHaveCount(1);
  }
});

// Intent (request): the recipe opens and closes gradually, on the approved times.
test("the fold-open recipe opens and closes on the fold's times", async ({ page }) => {
  await slowDown(page);
  await openItem(page, "fold-open");
  const trigger = page.locator("[data-demo-trigger]");
  for (const times of [shortOpen, shortClose]) {
    await trigger.click();
    await expect
      .poll(() =>
        page
          .locator("[data-demo-subject]")
          .evaluate((subject) =>
            Object.fromEntries(
              subject
                .getAnimations({ subtree: true })
                .map((a) => [
                  (a as CSSTransition).transitionProperty,
                  Math.round(Number(a.effect!.getTiming().duration)),
                ]),
            ),
          ),
      )
      .toEqual(times);
    await page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
  }
});

test("the list recipe adds a row and removes one on the fold's times", async ({ page }) => {
  await openItem(page, "list-enter-leave");
  await settled(page);
  await slowDown(page);
  // The demo holds two tasks: the oldest leaves as the new one arrives.
  await page.locator("[data-demo-trigger]").click();
  await expect
    .poll(() =>
      page.evaluate(() =>
        Object.fromEntries(
          document
            .getAnimations()
            .filter((a): a is CSSAnimation => a instanceof CSSAnimation)
            .map((a) => [a.animationName, Math.round(Number(a.effect!.getTiming().duration))]),
        ),
      ),
    )
    .toEqual({
      "merino-list-enter": 360,
      "merino-list-show": 216,
      "merino-list-arrive": 360,
      "merino-list-leave": 240,
      "merino-list-hide": 144,
      "merino-list-depart": 240,
    });
});

// The approved plan: a chevron turns with its panel, also in one kept in the page inside a taller fold.
test("a kept panel inside a taller fold turns its chevron on its own time", async ({ page }) => {
  await openItem(page, "accordion", { example: "page-search" });
  await shorten(page);
  // What a fold around the accordion leaves on what it holds, after the panels are in the page.
  await page
    .locator('[data-slot="accordion"]')
    .evaluate((root: HTMLElement) => root.style.setProperty("--merino-fold-stretch", "1.4"));
  await slowDown(page);
  const trigger = await closedTrigger(page).elementHandle();
  await trigger.click();
  const opening = await folding(page, trigger);
  expect([opening["grid-template-rows"], opening.rotate]).toEqual([360, 360]);
});

// Intent (plan, Fold): two parts that open in each other's place move together, chevrons included, and
// what is below does not jump; a chevron follows its own panel on a plain close and open too. The
// example uses the documented props only.
test("a swapped Collapsible pair moves as one", async ({ page }) => {
  await openItem(page, "collapsible", { example: "swap" });
  await page.addStyleTag({
    content: `[data-slot="collapsible-content"] > * { height: 96px !important; overflow: hidden; }`,
  });
  const group = await page.locator("[data-swap-group]").elementHandle();
  const delivery = await page.getByRole("button", { name: "Delivery" }).elementHandle();
  const returns = await page.getByRole("button", { name: "Returns" }).elementHandle();
  expect(await drift(returns, group)).toBeLessThan(1);
  for (const [trigger, moving] of [
    [delivery, 2],
    [delivery, 1],
    [delivery, 1],
  ] as const) {
    const turn = await turnGap(trigger);
    expect([turn.chevrons, turn.heights]).toEqual([moving, moving]);
    expect(turn.gap).toBeLessThan(0.02);
  }
});

// Intent (plan, Fold): a press halfway turns back, also one that lands before the panel has started.
test("a chevron turns back with a second press before its panel starts", async ({ page }) => {
  await openItem(page, "collapsible", { example: "swap" });
  const delivery = await page.getByRole("button", { name: "Delivery" }).elementHandle();
  expect(await pressBack(delivery)).toEqual({ held: true, away: 0, rest: "90deg" });
});
