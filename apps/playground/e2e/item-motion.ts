import { expect, test, type Page } from "@playwright/test";
import { openItem, settled } from "./helpers";

export interface Moved {
  property: string;
  duration: number;
  delay: number;
}

export interface ItemMotion {
  /** The elements whose subtree holds the motion under test. */
  subject: string;
  /** Elements under the subject whose own transitions belong to a component, not to the item. */
  ignore?: string;
  /** What a person does to change the item. */
  act: (page: Page) => Promise<void>;
  /** Waits until the change has been drawn, for changes that arrive later than the act. */
  drawn?: (page: Page) => Promise<void>;
  /** Every property full motion moves. */
  full: string[];
  /** What reduced motion still moves: a fade at most. Nothing when left out. */
  reduced?: string[];
  /** The tokens the full motion takes its durations from, each used at least once. */
  durations: string[];
}

export async function slowDown(page: Page): Promise<void> {
  // A slow clock keeps a 100 ms transition readable; the durations the browser reports stay the real ones.
  const session = await page.context().newCDPSession(page);
  await session.send("Animation.enable");
  await session.send("Animation.setPlaybackRate", { playbackRate: 0.05 });
}

/** Every transition under the subjects that lasts longer than 0 ms, which would be a jump. */
export async function moving(page: Page, subject: string, ignore?: string): Promise<Moved[]> {
  return page.evaluate(
    ([selector, ignored]) =>
      [...document.querySelectorAll(selector)]
        .flatMap((element) => element.getAnimations({ subtree: true }))
        .filter((animation): animation is CSSTransition => animation instanceof CSSTransition)
        .filter((animation) => {
          const { target } = animation.effect as KeyframeEffect;
          return !(ignored && target?.matches(ignored));
        })
        .map((animation) => {
          const timing = animation.effect?.getTiming();
          return {
            property: animation.transitionProperty,
            duration: Number(timing?.duration ?? 0),
            delay: Number(timing?.delay ?? 0),
          };
        })
        .filter((moved) => moved.duration > 0),
    [subject, ignore] as const,
  );
}

export async function tokenMs(page: Page, variable: string): Promise<number> {
  return page.evaluate((name) => {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    // The browser may serialise a time token as 0.22s or 220ms.
    return value.endsWith("ms") ? Number.parseFloat(value) : Number.parseFloat(value) * 1000;
  }, variable);
}

const modes = [
  { label: "full motion", reduced: false, attribute: false },
  { label: "reduced motion from the system setting", reduced: true, attribute: false },
  { label: 'reduced motion from data-motion="reduced"', reduced: true, attribute: true },
] as const;

/**
 * The item's demo moves nothing on its first render, moves `full` over its tokens when a person
 * changes it, and under reduced motion from either switch moves only what `reduced` names.
 */
export function testItemMotion(id: string, item: ItemMotion): void {
  test(`${id} moves nothing on its first render`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    // Slowed before the page loads, so a transition run on arrival would still be under way here.
    await slowDown(page);
    await openItem(page, id);
    expect(await moving(page, item.subject, item.ignore)).toEqual([]);
  });

  for (const mode of modes) {
    test(`${id} applies its change with ${mode.label}`, async ({ page }) => {
      await page.emulateMedia({
        reducedMotion: mode.reduced && !mode.attribute ? "reduce" : "no-preference",
      });
      await openItem(page, id, mode.attribute ? { motion: "reduced" } : {});
      await settled(page);
      await slowDown(page);
      await item.act(page);
      await item.drawn?.(page);
      const moved = await moving(page, item.subject, item.ignore);
      if (mode.reduced) {
        expect([...new Set(moved.map((m) => m.property))].sort()).toEqual(item.reduced ?? []);
        for (const each of moved) expect(each.duration).toBeLessThanOrEqual(120);
        return;
      }
      expect([...new Set(moved.map((m) => m.property))].sort()).toEqual(item.full);
      const durations = moved.map((m) => m.duration);
      for (const token of item.durations) expect(durations).toContain(await tokenMs(page, token));
    });
  }
}
