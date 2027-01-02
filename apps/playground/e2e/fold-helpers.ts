import type { ElementHandle, Page } from "@playwright/test";

/** The first thing on the page that is folded and can be opened. */
export const closedTrigger = (page: Page) =>
  page
    .getByTestId("stage")
    .locator('[aria-expanded="false"]:not([aria-haspopup]):not([disabled])')
    .first();

export interface Running {
  property: string;
  duration: number;
}

/** Waits for a height to move, then holds every transition on the page still. */
export async function hold(page: Page): Promise<Running[]> {
  // Running, not merely present: after a reversal the transition held before it stays until the
  // component turns, a frame or more after the press.
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .some(
        (a) =>
          a instanceof CSSTransition &&
          a.transitionProperty === "grid-template-rows" &&
          a.playState === "running",
      ),
  );
  return page.evaluate(() =>
    document
      .getAnimations()
      .filter((a): a is CSSTransition => a instanceof CSSTransition)
      .map((a) => {
        a.pause();
        return { property: a.transitionProperty, duration: Number(a.effect!.getTiming().duration) };
      }),
  );
}

export async function seek(page: Page, ms: number): Promise<void> {
  await page.evaluate((time) => {
    for (const animation of document.getAnimations()) animation.currentTime = time;
  }, ms);
}

export const height = (page: Page, selector: string, index = 0) =>
  page
    .locator(selector)
    .nth(index)
    .evaluate((element) => element.getBoundingClientRect().height);

const panels = [
  "accordion-panel",
  "collapsible-panel",
  "tree-view-group",
  "answer-feedback-panel",
  "app-sidebar-group-panel",
]
  .map((slot) => `[data-slot="${slot}"]`)
  .join(", ");

/** Holds what every panel shows under 96 px, where a fold takes its base time and a typed one holds. */
export const shorten = (page: Page, ...more: string[]) =>
  page.addStyleTag({
    content: `:is(${[panels, ...more].join(", ")}) > * > * { height: 20px !important; min-height: 0; overflow: hidden; margin-block: 0; padding-block: 0; }`,
  });

/**
 * How far, in px, the bottom of `below` strays from where it stood, on every real frame from the press:
 * nothing is paused or sought, so a panel that starts a frame late shows.
 */
export async function drift(
  pressed: ElementHandle<Element>,
  below: ElementHandle<Element>,
): Promise<number> {
  return pressed.evaluate(async (button, under) => {
    const at = () => under.getBoundingClientRect().bottom;
    const from = at();
    let most = 0;
    (button as HTMLElement).click();
    const start = performance.now();
    while (performance.now() - start < 700) {
      await new Promise(requestAnimationFrame);
      most = Math.max(most, Math.abs(at() - from));
    }
    return most;
  }, below);
}

/**
 * How far any turning chevron strays from any moving height, as a share of the way each has gone, on
 * every painted frame from the press: nothing is paused or sought, so a late start or another curve
 * shows. `chevrons` and `heights` count what was seen moving.
 */
export async function turnGap(
  pressed: ElementHandle<Element>,
): Promise<{ gap: number; chevrons: number; heights: number }> {
  return pressed.evaluate(async (button) => {
    const chevrons = new Map<Element, number>();
    const heights = new Map<Element, number>();
    let gap = 0;
    (button as HTMLElement).click();
    const start = performance.now();
    while (performance.now() - start < 700) {
      // A task after the frame callbacks: what the frame painted, the panel's start included.
      await new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
      // One that has left the page's animations has arrived.
      for (const seen of [chevrons, heights]) {
        for (const target of seen.keys()) seen.set(target, 1);
      }
      for (const running of document.getAnimations() as CSSTransition[]) {
        const seen =
          running.transitionProperty === "rotate"
            ? chevrons
            : running.transitionProperty === "grid-template-rows"
              ? heights
              : null;
        const effect = running.effect as KeyframeEffect;
        seen?.set(effect.target!, effect.getComputedTiming().progress ?? 0);
      }
      // A chevron that moves before any height has is measured against one that has not moved.
      for (const turned of chevrons.values()) {
        for (const grown of heights.size ? heights.values() : [0]) {
          gap = Math.max(gap, Math.abs(turned - grown));
        }
      }
    }
    return { gap, chevrons: chevrons.size, heights: heights.size };
  });
}

/**
 * Presses an open trigger and, in the task where its panel is given its closed state and so has not
 * started, presses it again. `held` says the chevron was still waiting for that start, `away` is the
 * furthest, in degrees, it then moved away from its open angle from one frame to the next, and `rest`
 * is where it ends.
 */
export async function pressBack(
  pressed: ElementHandle<Element>,
): Promise<{ held: boolean; away: number; rest: string }> {
  return pressed.evaluate(async (button) => {
    const panel = document.getElementById(button.getAttribute("aria-controls")!)!;
    const chevron = button.querySelector("svg")!;
    const angle = () => parseFloat(getComputedStyle(chevron).rotate) || 0;
    const open = angle();
    let held = false;
    await new Promise<void>((done) => {
      // Told after the component's own observer, which was set up first.
      const closing = new MutationObserver(() => {
        if (panel.getAttribute("data-state") !== "closed") return;
        closing.disconnect();
        held = chevron.getAnimations().some((a) => a.playState === "paused");
        (button as HTMLElement).click();
        done();
      });
      closing.observe(panel, { attributes: true });
      (button as HTMLElement).click();
    });
    let off = Math.abs(open - angle());
    let away = 0;
    const start = performance.now();
    while (performance.now() - start < 700) {
      await new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
      const now = Math.abs(open - angle());
      away = Math.max(away, Math.round(now - off));
      off = now;
    }
    return { held, away, rest: getComputedStyle(chevron).rotate };
  });
}

/**
 * The times of the one fold now moving, in ms: the panel's height, its content's fade and travel, and
 * the chevron in the trigger where it has one. They are held at their first frame and then finished.
 */
export async function folding(
  page: Page,
  trigger: ElementHandle<Element>,
): Promise<Record<string, number>> {
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .some((a) => a instanceof CSSTransition && a.transitionProperty === "grid-template-rows"),
  );
  return trigger.evaluate((pressed) => {
    const all = document
      .getAnimations()
      .filter((a): a is CSSTransition => a instanceof CSSTransition);
    for (const running of all) running.pause();
    const target = (a: CSSTransition) => (a.effect as KeyframeEffect).target!;
    const rows = all.filter((a) => a.transitionProperty === "grid-template-rows");
    if (rows.length !== 1) throw new Error(`${rows.length} heights move`);
    const panel = target(rows[0]!);
    const content = [...(panel.firstElementChild?.children ?? [])];
    const times: Record<string, number> = {};
    for (const running of all) {
      const property = running.transitionProperty;
      const ours =
        running === rows[0] ||
        ((property === "opacity" || property === "translate") &&
          content.includes(target(running))) ||
        (property === "rotate" && pressed.contains(target(running)));
      if (ours) times[property] = Math.round(Number(running.effect!.getTiming().duration));
    }
    for (const running of all) running.finish();
    return times;
  });
}

/** The approved times of a short fold: the content fades over 60% of them. */
export const shortOpen = { "grid-template-rows": 360, opacity: 216, translate: 360 };
export const shortClose = { "grid-template-rows": 240, opacity: 144, translate: 240 };

/** The transitions of folds on the page, their heights, chevrons and content: none before a press. */
export const atRest = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .filter((a): a is CSSTransition => a instanceof CSSTransition)
      .filter((a) => {
        if (a.transitionProperty === "rotate") return true;
        if (a.transitionProperty === "grid-template-rows") return true;
        const panel = (a.effect as KeyframeEffect).target!.parentElement?.parentElement;
        return (
          panel != null && getComputedStyle(panel).transitionProperty.includes("grid-template-rows")
        );
      })
      .map((a) => a.transitionProperty),
  );
