import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import {
  REDUCED_MS,
  motionIds,
  motionModes,
  moves,
  openInMode,
  openItem,
  settled,
  slowDown,
  tokenMs,
  type MotionMode,
} from "./helpers";

// The motion tokens hold the reduced branch; these read what the browser actually applies.
test.describe("reduced motion", () => {
  for (const [label, reduced] of [
    ["full", false],
    ["reduced", true],
  ] as const) {
    test(`button press scale with ${label} motion`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
      await openItem(page, "button");
      const button = page.locator('[data-slot="button"][data-variant="secondary"]').first();
      const box = await button.boundingBox();
      if (!box) throw new Error("button has no box");
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      // The browser reports an identity scale as "none" or "1"; either means no press movement.
      await expect
        .poll(async () => {
          const scale = await button.evaluate((el) => getComputedStyle(el).scale);
          return Number(scale === "none" ? 1 : scale);
        })
        .toBe(reduced ? 1 : 0.97);
      // The press transition runs 120ms with full motion and is instant under reduced motion.
      const durations = await button.evaluate((el) =>
        getComputedStyle(el).transitionDuration.split(", "),
      );
      expect(durations.every((d) => d === (reduced ? "0s" : "0.12s"))).toBe(true);
      await page.mouse.up();
    });
  }

  // Intent (feedback set: spinner, meter, banner, steps and upgrades): the spinner turns with full motion and stands still under reduced
  // motion, from the system setting or from data-motion="reduced".
  for (const [label, media, motion] of [
    ["full motion", "no-preference", undefined],
    ["the system setting", "reduce", undefined],
    ["data-motion=reduced", "no-preference", "reduced"],
  ] as const) {
    test(`spinner arc with ${label}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: media });
      await openItem(page, "spinner", motion ? { motion } : {});
      const arc = page.locator('[data-slot="spinner-arc"]').first();
      await expect(arc).toBeVisible();
      const name = await arc.evaluate((el) => getComputedStyle(el).animationName);
      expect(name).toBe(label === "full motion" ? "spin" : "none");
    });
  }

  test("data-motion=reduced forces the reduced branch without the system setting", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openItem(page, "button", { motion: "reduced" });
    const scale = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--merino-press-scale").trim(),
    );
    expect(scale).toBe("1");
  });
});

// Intent (task goal): read each motion recipe's applied transition under full and reduced motion.

interface Applied {
  subject: number;
  name: string;
  duration: number;
  delay: number;
  easing: string;
  properties: string[];
}

type Trigger = "click" | "press";

interface Recipe {
  /** What the person does to start the motion. */
  trigger?: Trigger;
  /** The whole set of properties full motion moves across the demo's subjects. */
  full: string[];
  /** The foundation token the full animation takes its duration from. */
  token: string;
  /** The whole set reduced motion moves: a fade at most, and nothing for a recipe that stands still. */
  reduced: string[];
}

const recipes: Record<string, Recipe> = {
  "rise-in": { full: ["opacity", "transform"], token: "--merino-enter-fade", reduced: ["opacity"] },
  "grow-from-trigger": {
    full: ["opacity", "transform"],
    token: "--merino-dur-base",
    reduced: ["opacity"],
  },
  "slide-from-edge": {
    full: ["opacity", "transform"],
    token: "--merino-dur-slow",
    reduced: ["opacity"],
  },
  "fold-open": {
    full: ["gridTemplateRows", "opacity", "translate"],
    token: "--merino-open-fold-time",
    reduced: ["opacity"],
  },
  "list-enter-leave": {
    full: ["gridTemplateRows", "opacity", "translate"],
    token: "--merino-open-fold-time",
    reduced: ["opacity"],
  },
  press: { trigger: "press", full: ["transform"], token: "--merino-button-press-in", reduced: [] },
  "check-draw": { full: ["scale"], token: "--merino-dur-fast", reduced: ["opacity"] },
  "error-nudge": { full: ["transform"], token: "--merino-dur-slow", reduced: ["opacity"] },
  "icon-swap": {
    full: ["filter", "opacity", "scale"],
    token: "--merino-dur-base",
    reduced: ["opacity"],
  },
  "busy-button": {
    full: ["filter", "opacity", "transform"],
    token: "--merino-dur-base",
    reduced: ["opacity"],
  },
  "number-tick": { full: ["transform"], token: "--merino-dur-slow", reduced: [] },
  "text-swap": {
    full: ["filter", "opacity", "transform"],
    token: "--merino-dur-base",
    reduced: ["opacity"],
  },
  "skeleton-reveal": {
    full: ["filter", "opacity", "transform"],
    token: "--merino-dur-slow",
    reduced: ["opacity"],
  },
  "sliding-indicator": { full: ["transform"], token: "--merino-dur-base", reduced: [] },
  "reorder-glide": { full: ["transform"], token: "--merino-dur-slow", reduced: [] },
  "step-forward-back": {
    full: ["filter", "opacity", "transform"],
    token: "--merino-dur-base",
    reduced: ["opacity"],
  },
};

/** Every animation under every element the demo marks as a subject, with the subject's position. */
async function read(page: Page): Promise<Applied[]> {
  return page.evaluate(() => {
    const ignored = new Set(["offset", "easing", "composite", "computedOffset"]);
    return [...document.querySelectorAll("[data-demo-subject]")].flatMap((subject, index) =>
      subject.getAnimations({ subtree: true }).map((animation) => {
        const timing = animation.effect?.getTiming();
        const keyframes = (animation.effect as KeyframeEffect).getKeyframes();
        return {
          subject: index,
          name:
            animation instanceof CSSTransition
              ? animation.transitionProperty
              : (animation as CSSAnimation).animationName,
          duration: Number(timing?.duration ?? 0),
          delay: Number(timing?.delay ?? 0),
          easing: String(keyframes[0]?.easing ?? timing?.easing ?? ""),
          properties: [
            ...new Set(
              keyframes.flatMap((frame) => Object.keys(frame)).filter((p) => !ignored.has(p)),
            ),
          ].sort(),
        };
      }),
    );
  });
}

/** The leading time of a token such as "0.252s linear(...)", in milliseconds. */
async function leadingMs(page: Page, variable: string): Promise<number> {
  return page.evaluate((name) => {
    const first = (
      getComputedStyle(document.documentElement).getPropertyValue(name).trim().split(/\s+/)[0] ?? ""
    ).trim();
    return first.endsWith("ms") ? Number.parseFloat(first) : Number.parseFloat(first) * 1000;
  }, variable);
}

async function start(page: Page, id: string, trigger: Trigger): Promise<void> {
  await expect(page.locator("[data-demo-trigger]").first()).toBeVisible();
  // Rest the page first: motion that plays on load is not the motion under test.
  await settled(page);
  await slowDown(page);
  const button = page.locator("[data-demo-trigger]").first();
  if (trigger === "press") {
    const box = await button.boundingBox();
    if (!box) throw new Error(`${id}: the trigger has no box`);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
  } else {
    await button.click();
  }
}

async function openRecipe(page: Page, id: string, mode: MotionMode): Promise<void> {
  await openInMode(page, id, mode);
  if (id === "sliding-indicator")
    await expect(page.locator('[data-merino-indicator][data-ready="true"]')).toBeVisible();
}

// The everyday recipes are named here apart from the table, so deleting a table row cannot also delete
// its checks; a later Pro recipe adds its own coverage and need not join either list.
const everyday = [
  "rise-in",
  "grow-from-trigger",
  "slide-from-edge",
  "fold-open",
  "list-enter-leave",
  "press",
  "check-draw",
  "error-nudge",
  "icon-swap",
  "busy-button",
  "number-tick",
  "text-swap",
  "skeleton-reveal",
  "sliding-indicator",
  "reorder-glide",
  "step-forward-back",
];

test("every everyday recipe has a row in the table and a demo to read", () => {
  expect(Object.keys(recipes).sort()).toEqual([...everyday].sort());
  expect(motionIds).toEqual(expect.arrayContaining(everyday));
});

for (const id of everyday) {
  const recipe = recipes[id] as Recipe;
  for (const mode of motionModes) {
    test(`${id} applies its transition with ${mode.label}`, async ({ page }) => {
      await openRecipe(page, id, mode);
      await start(page, id, recipe.trigger ?? "click");
      const applied = await read(page);
      // An animation that lasts 0 ms is a jump, not motion.
      const moving = applied.filter((a) => a.duration > 0);
      const seen = [...new Set(moving.flatMap((a) => a.properties))].sort();

      if (!mode.reduced) {
        expect(seen).toEqual(recipe.full);
        expect(moving.map((a) => a.duration)).toContain(await tokenMs(page, recipe.token));
      } else {
        // The whole reduced set is checked, so a promised fade cannot go missing and a move cannot stay.
        expect(seen).toEqual(recipe.reduced);
        for (const a of moving) {
          expect(a.duration).toBeLessThanOrEqual(REDUCED_MS);
          expect(a.delay).toBe(0);
        }
      }
      if (recipe.trigger === "press") await page.mouse.up();
    });
  }
}

for (const mode of motionModes) {
  test(`rise-in staggers its second row and plays its exit with ${mode.label}`, async ({
    page,
  }) => {
    await openRecipe(page, "rise-in", mode);
    await settled(page);
    await slowDown(page);
    await page.locator("[data-demo-trigger]").click();
    const entering = await read(page);
    const stagger = Math.max(...entering.filter((a) => a.subject === 1).map((a) => a.delay));
    // The step is half --merino-dur-fast, which is 50 ms at full motion and none at reduced.
    expect(stagger).toBe(mode.reduced ? 0 : (await tokenMs(page, "--merino-dur-fast")) / 2);
    // The enter is the spring on the move and the fade token on the opacity; reduced motion has the 120 ms fade only.
    const entered = entering.filter((a) => a.name.startsWith("merino-rise-in"));
    const enterMs = entered.map((a) => a.duration);
    if (mode.reduced) expect(Math.max(...enterMs)).toBeLessThanOrEqual(REDUCED_MS);
    else {
      const spring = await leadingMs(page, "--merino-spring-enter");
      expect(enterMs).toContain(spring);
      // The move runs on the spring curve, not a keyword easing that merely lasts as long.
      expect(entered.find((a) => a.duration === spring)?.easing.startsWith("linear(")).toBe(true);
      expect(enterMs).toContain(await tokenMs(page, "--merino-enter-fade"));
    }
    await settled(page);
    await page.locator("[data-demo-leave]").click();
    const leaving = (await read(page)).filter((a) => a.name.startsWith("merino-rise-out"));
    // Leaving is faster than entering, as the approved recipe says.
    if (!mode.reduced)
      expect(Math.max(...leaving.map((a) => a.duration))).toBeLessThan(Math.max(...enterMs));
    expect(leaving.map((a) => a.duration)).toContain(await tokenMs(page, "--merino-exit-fade"));
    const seen = [...new Set(leaving.filter((a) => a.duration > 0).flatMap((a) => a.properties))];
    expect(seen.sort()).toEqual(mode.reduced ? ["opacity"] : ["opacity", "transform"]);
    expect(leaving.length).toBeGreaterThan(0);
  });

  test(`list-enter-leave removes a row through its exit with ${mode.label}`, async ({ page }) => {
    await openRecipe(page, "list-enter-leave", mode);
    await settled(page);
    await slowDown(page);
    const rows = page.locator("[data-merino-list-item]");
    const before = await rows.count();
    await page
      .getByRole("button", { name: /^Remove/ })
      .first()
      .click();
    const leaving = (await read(page)).filter((a) => a.name.startsWith("merino-list-"));
    // With reduced motion a row, a fold, goes at once and nothing of the list moves.
    expect(leaving.map((a) => a.name).sort()).toEqual(
      mode.reduced ? [] : ["merino-list-depart", "merino-list-hide", "merino-list-leave"],
    );
    expect([...new Set(leaving.flatMap((a) => a.properties))].sort()).toEqual(
      mode.reduced ? [] : ["gridTemplateRows", "opacity", "translate"],
    );
    await page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
    await expect(rows).toHaveCount(before - 1);
  });

  test(`list-enter-leave's rows already there stay still on arrival with ${mode.label}`, async ({
    page,
  }) => {
    await slowDown(page);
    await openRecipe(page, "list-enter-leave", mode);
    await expect(page.locator("[data-merino-list-item]").first()).toBeVisible();
    expect((await read(page)).filter((a) => a.name.startsWith("merino-list-"))).toEqual([]);
  });

  test(`step-forward-back slides the other way going back with ${mode.label}`, async ({ page }) => {
    await openRecipe(page, "step-forward-back", mode);
    const fromOffset = (): Promise<string> =>
      page.evaluate(() => {
        const panel = document.querySelector("[data-demo-subject]");
        const frames = (panel?.getAnimations()[0]?.effect as KeyframeEffect).getKeyframes();
        return String(frames[0]?.["transform"] ?? "");
      });
    await page.locator("[data-demo-trigger]").click();
    // Going forward enters from the right: a positive offset, the opposite of going back.
    const forward = await fromOffset();
    const offset = (value: string): number =>
      Number(/^translateX\((-?[\d.]+)px\)/.exec(value)?.[1]);
    if (mode.reduced) expect(forward).toBe("");
    else expect(offset(forward)).toBeGreaterThan(0);
    await settled(page);
    await slowDown(page);
    await page.getByRole("button", { name: "Back" }).click();
    const applied = (await read(page)).filter((a) => a.duration > 0);
    expect(applied.map((a) => a.name)).toEqual([
      mode.reduced ? "merino-step-fade" : "merino-step-back",
    ]);
    const from = await fromOffset();
    // Going back enters from the left, so the starting offset is negative; reduced motion has none.
    if (mode.reduced) expect(from).toBe("");
    else expect(offset(from)).toBeLessThan(0);
  });
}

test("list-enter-leave still removes a row when its exit is turned off", async ({ page }) => {
  await openItem(page, "list-enter-leave");
  await settled(page);
  await page.addStyleTag({ content: "[data-merino-list-item] { animation: none !important; }" });
  const rows = page.locator("[data-merino-list-item]");
  const before = await rows.count();
  await page
    .getByRole("button", { name: /^Remove/ })
    .first()
    .click();
  await expect(rows).toHaveCount(before - 1);
});

// Intent: a row's glide begins exactly where the person last saw the row, whatever has moved the list
// since the order before, and also when something opens above the list together with the new order.
const listBox = "div:has(> [data-merino-glide])";
const reversed = `${listBox}:has([data-glide-key="Margaret"]:first-child)`;
for (const [when, css] of [
  ["the list has not moved", ""],
  ["the list moved down since the last order", "[data-merino-glide] { margin-top: 40px }"],
  ["the list's own padding changed", "[data-merino-glide] { padding: 24px }"],
  ["the list moves down with the new order", `${reversed} { padding-top: 40px }`],
  [
    "a positioned box around the list moves down with the new order",
    `${listBox} { position: relative } ${reversed} { margin-top: 40px }`,
  ],
] as const) {
  test(`reorder-glide starts each row where it stood when ${when}`, async ({ page }) => {
    await openItem(page, "reorder-glide");
    const places = (): Promise<Record<string, number[]>> =>
      page.locator("[data-glide-key]").evaluateAll((rows) =>
        Object.fromEntries(
          rows.map((row) => {
            const { left, top } = row.getBoundingClientRect();
            return [row.textContent, [left, top]];
          }),
        ),
      );
    // The style lands after the hook's first commit, so nothing re-renders between it and the press.
    if (css) await page.addStyleTag({ content: css });
    await settled(page);
    await slowDown(page);
    const stood = await places();
    expect(Object.keys(stood)).toEqual(["Ada", "Grace", "Linus", "Margaret"]);
    await page.getByRole("button", { name: "Reverse order" }).click();
    await page.evaluate(() =>
      document.getAnimations().forEach((animation) => {
        animation.pause();
        animation.currentTime = 0;
      }),
    );
    const start = await places();
    expect(Object.keys(start)).toEqual(["Margaret", "Linus", "Grace", "Ada"]);
    // Layout offsets are whole pixels, so the two reads behind a glide round by half a pixel each.
    const jumps = Object.entries(stood).flatMap(([name, place]) =>
      place.map((at, axis) => Math.abs((start[name]?.[axis] ?? NaN) - at)),
    );
    expect(Math.max(...jumps)).toBeLessThan(1);
  });
}

test("the playground lists the Motion kind with every recipe and renders them without errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Items" });
  await expect(nav.getByText("Motion", { exact: true })).toBeVisible();
  for (const id of everyday) {
    await expect(page.getByTestId(`gallery-${id}`)).not.toBeEmpty();
    await expect(nav.getByRole("button", { name: id, exact: true })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

for (const id of everyday) {
  for (const theme of ["light", "dark"] as const) {
    test(`${id} has no axe violations in ${theme}`, async ({ page }) => {
      await openItem(page, id, { theme, open: true });
      // Axe reads the colour a row has right now, so a row still fading in reads as low contrast.
      await settled(page);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`,
        ),
      ).toEqual([]);
    });
  }
}

// The open and close times of the approved plan, open then close, in ms.
const openCloseMs = {
  calm: {
    fold: [360, 240],
    grow: [240, 140],
    rise: [320, 200],
    slide: [400, 260],
    swap: [200, 200],
  },
  crisp: {
    fold: [234, 156],
    grow: [156, 91],
    rise: [208, 130],
    slide: [260, 169],
    swap: [130, 130],
  },
  lively: {
    fold: [414, 276],
    grow: [276, 161],
    rise: [368, 230],
    slide: [460, 299],
    swap: [230, 230],
  },
} as const;

const readOpenCloseTimes = (el: Element) => {
  const style = getComputedStyle(el);
  const get = (name: string) => style.getPropertyValue(`--merino-${name}`).trim();
  return {
    fold: [get("open-fold-time"), get("close-fold-time")],
    grow: [get("open-grow"), get("close-grow")],
    rise: [get("open-rise"), get("close-rise")],
    slide: [get("open-slide"), get("close-slide")],
    swap: [get("open-swap"), get("close-swap")],
  };
};

// Intent: the motion feel (data-motion-feel) retunes durations and springs for everything under
// it, and reduced motion always wins over the feel.
const feelValues = {
  calm: {
    fast: 100,
    base: 160,
    slow: 220,
    press: 232,
    enter: 252,
    toggle: 196,
    layout: 272,
  },
  crisp: {
    fast: 80,
    base: 120,
    slow: 180,
    press: 154,
    enter: 188,
    toggle: 161,
    layout: 200,
  },
  lively: {
    fast: 120,
    base: 200,
    slow: 280,
    press: 297,
    enter: 357,
    toggle: 276,
    layout: 370,
  },
} as const;

/** The custom properties a feel changes, read where the browser applies them. */
const readFeelTokens = (el: Element) => {
  const style = getComputedStyle(el);
  const get = (name: string) => style.getPropertyValue(`--merino-${name}`).trim();
  return {
    fast: get("dur-fast"),
    base: get("dur-base"),
    slow: get("dur-slow"),
    press: get("spring-press"),
    enter: get("spring-enter"),
    toggle: get("spring-toggle"),
    layout: get("spring-layout"),
  };
};
/** Chromium serialises a computed custom property's time as seconds (".12s"), so compare in milliseconds. */
const feelMs = (value: string) => {
  const m = /^(\d*\.?\d+)(ms|s)\b/.exec(value.trim());
  return m ? Math.round(Number(m[1]) * (m[2] === "s" ? 1000 : 1)) : NaN;
};

test.describe("motion feel", () => {
  for (const feel of ["calm", "crisp", "lively"] as const) {
    test(`${feel} applies its durations and springs, and the dialog enter follows`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await openItem(page, "dialog", { feel });
      const want = feelValues[feel];
      const tokens = await page.locator("html").evaluate(readFeelTokens);
      expect([tokens.fast, tokens.base, tokens.slow].map(feelMs)).toEqual([
        want.fast,
        want.base,
        want.slow,
      ]);
      expect([
        feelMs(tokens.press),
        feelMs(tokens.enter),
        feelMs(tokens.toggle),
        feelMs(tokens.layout),
      ]).toEqual([want.press, want.enter, want.toggle, want.layout]);
      const openClose = await page.locator("html").evaluate(readOpenCloseTimes);
      expect(
        Object.fromEntries(
          Object.entries(openClose).map(([kind, times]) => [kind, times.map(feelMs)]),
        ),
      ).toEqual(openCloseMs[feel]);

      await settled(page);
      await slowDown(page);
      await page.getByRole("button", { name: "Rename project" }).click();
      await expect
        .poll(() => moves(page.locator('[data-slot="dialog"]')))
        .toEqual({
          opacity: "0 to 1, 110 ms",
          translate: `0px 4px to rest, ${want.enter} ms, spring`,
          scale: `0.98 to rest, ${want.enter} ms, spring`,
        });
    });
  }

  test("a feel on a descendant retunes only that subtree", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openItem(page, "button", { feel: "crisp" });
    const read = await page.evaluate(() => {
      const inner = document.createElement("div");
      inner.setAttribute("data-motion-feel", "lively");
      document.body.append(inner);
      const calm = document.createElement("div");
      calm.setAttribute("data-motion-feel", "calm");
      document.body.append(calm);
      return {
        root: getComputedStyle(document.documentElement)
          .getPropertyValue("--merino-dur-slow")
          .trim(),
        lively: getComputedStyle(inner).getPropertyValue("--merino-dur-slow").trim(),
        calm: getComputedStyle(calm).getPropertyValue("--merino-dur-slow").trim(),
      };
    });
    expect({
      root: feelMs(read.root),
      lively: feelMs(read.lively),
      calm: feelMs(read.calm),
    }).toEqual({
      root: 180,
      lively: 280,
      calm: 220,
    });
  });

  for (const feel of ["crisp", "lively"] as const) {
    test(`reduced motion wins over ${feel}: the system setting`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await openItem(page, "dialog", { feel });
      const read = await page.evaluate(() => {
        const inner = document.createElement("div");
        inner.setAttribute("data-motion-feel", "lively");
        document.body.append(inner);
        const pick = (el: Element) => {
          const s = getComputedStyle(el);
          return [
            s.getPropertyValue("--merino-dur-slow").trim(),
            s.getPropertyValue("--merino-spring-enter").trim(),
          ];
        };
        return { root: pick(document.documentElement), inner: pick(inner) };
      });
      expect(read.root.map(feelMs)).toEqual([120, 0]);
      expect(read.inner.map(feelMs)).toEqual([120, 0]);
      await settled(page);
      await slowDown(page);
      await page.getByRole("button", { name: "Rename project" }).click();
      await expect
        .poll(() => moves(page.locator('[data-slot="dialog"]')))
        .toEqual({ opacity: "0 to 1, 120 ms" });
    });

    test(`reduced motion wins over ${feel}: data-motion=reduced, even on a nested feel`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await openItem(page, "button", { motion: "reduced", feel });
      const read = await page.evaluate(() => {
        const inner = document.createElement("div");
        inner.setAttribute("data-motion-feel", "lively");
        document.body.append(inner);
        const same = document.createElement("div");
        same.setAttribute("data-motion", "reduced");
        same.setAttribute("data-motion-feel", "crisp");
        document.body.append(same);
        const pick = (el: Element) =>
          getComputedStyle(el).getPropertyValue("--merino-dur-fast").trim();
        return [document.documentElement, inner, same].map(pick);
      });
      expect(read.map(feelMs)).toEqual([120, 120, 120]);
    });
  }

  test("data-motion=full brings the feel back under the system's reduced setting", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openItem(page, "button", { motion: "full", feel: "crisp" });
    const fast = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--merino-dur-fast").trim(),
    );
    expect(feelMs(fast)).toBe(80);
  });
});
