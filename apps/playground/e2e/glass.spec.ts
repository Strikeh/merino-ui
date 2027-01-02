import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  alphaOf,
  blurOf,
  lowestContrast,
  layersShowingContent,
  marksShowingALine,
  opaqueLayers,
  describeCoveringPaints,
  openOnClearGlass,
  readyOnGlass,
} from "./glass-helpers";
import { itemIds, openItem, settled } from "./helpers";

// Intent: the approved goal "Glass surface: one switch for every Merino part", as docs/tokens.md
// states it under Glass. GLASS is that blur, typed here so a changed value has to be meant.
const GLASS = "blur(26px)";

const surface = (target: Locator, value: "glass" | "solid"): Promise<void> =>
  target.first().evaluate((el, next) => el.setAttribute("data-surface", next), value);

const card = '[data-slot="card"][data-variant="outline"]';

const backgroundOf = (target: Locator): Promise<string> =>
  target.first().evaluate((el) => getComputedStyle(el).backgroundColor);

test.describe("the switch", () => {
  test("turns the panels under it to glass and leaves the rest solid", async ({ page }) => {
    await openItem(page, "card");
    const first = page.locator(card).first();
    const second = page.locator('[data-slot="card"][data-variant="raised"]').first();
    expect(await blurOf(first)).toBe("");

    await first.evaluate((el) => el.parentElement!.setAttribute("data-surface", "glass"));
    expect(await blurOf(first)).toContain(GLASS);
    expect(await blurOf(second)).toContain(GLASS);

    await surface(second, "solid");
    expect(await blurOf(first)).toContain(GLASS);
    expect(await blurOf(second)).toBe("");
  });

  test("gives a part turned back to solid inside a panel its solid colours", async ({ page }) => {
    await openItem(page, "card");
    const title = page.locator(`${card} [data-slot="card-title"]`).first();
    const colours = () =>
      title.evaluate((el) => {
        const probe = el.appendChild(document.createElement("i"));
        probe.style.cssText =
          "background-color: var(--merino-surface); color: var(--merino-fg-muted)";
        const { backgroundColor, color } = getComputedStyle(probe);
        el.removeChild(probe);
        return [backgroundColor, color];
      });
    const solid = await colours();

    await surface(page.locator("html"), "glass");
    expect(await colours()).not.toEqual(solid);

    await surface(title, "solid");
    expect(await colours()).toEqual(solid);
  });

  test("lets less of the picture through at each strength", async ({ page }) => {
    const alphas: number[] = [];
    for (const strength of ["clear", "balanced", "dense"]) {
      await page.goto(`/?item=card&bare=1&surface=glass&strength=${strength}`);
      await page.waitForSelector("html[data-ready]");
      alphas.push(
        await page
          .locator(card)
          .first()
          .evaluate((el) => {
            const canvas = new OffscreenCanvas(1, 1).getContext("2d")!;
            canvas.fillStyle = getComputedStyle(el).backgroundColor;
            canvas.fillRect(0, 0, 1, 1);
            return canvas.getImageData(0, 0, 1, 1).data[3]!;
          }),
      );
    }
    const [clear, balanced, dense] = alphas as [number, number, number];
    expect(clear).toBeLessThan(balanced);
    expect(balanced).toBeLessThan(dense);
  });
});

// Intent: "one blur per panel, never nested; long rows never blur". A component's own blur, such as the
// one under words on a photo, is that panel's one blur.
test.describe("one blur", () => {
  /** Every element of the page, in order, and whether it or its ::before draws any backdrop blur. */
  const elements = (page: Page) =>
    page.evaluate((glass) => {
      const all = [...document.querySelectorAll("body *")];
      return all.map((el) => {
        const filters = [getComputedStyle(el).backdropFilter];
        // A pseudo-element that is not drawn still reports its filter.
        for (const pseudo of ["::before", "::after"]) {
          const style = getComputedStyle(el, pseudo);
          if (style.content !== "none") filters.push(style.backdropFilter);
        }
        const slot = el.getAttribute("data-slot");
        return {
          name: slot ?? el.tagName.toLowerCase(),
          parent: all.indexOf(el.parentElement!),
          blur: filters.some((filter) => filter !== "none"),
          layers: filters.filter((filter) => filter !== "none").length,
          glass: filters.some((filter) => filter.includes(glass)),
          row: el.matches('tbody tr, [role="row"], [data-slot$="-row"]'),
        };
      });
    }, GLASS);

  for (const id of itemIds) {
    test(`${id} stacks no blur on glass`, async ({ page }) => {
      for (const pane of ["", "&pane=1"]) {
        await page.goto(`/?item=${id}&bare=1&open=1&motion=reduced&surface=glass${pane}`);
        await page.waitForSelector("html[data-ready]");
        const list = await elements(page);
        const nested = list.flatMap((el) => {
          if (!el.blur) return [];
          for (let up = el.parent; up >= 0; up = list[up]!.parent) {
            const above = list[up]!;
            if (above.blur && (above.glass || el.glass)) return [`${el.name} in ${above.name}`];
          }
          return [];
        });
        expect(nested).toEqual([]);
        // An element and its own pseudo-element would be two blurs of one panel.
        expect(list.filter((el) => el.layers > 1).map((el) => el.name)).toEqual([]);
        expect(list.filter((el) => el.row && el.glass).map((el) => el.name)).toEqual([]);
      }
    });
  }

  test("blurs each of the card page's panels once and none of the table's rows", async ({
    page,
  }) => {
    await page.goto("/?item=table&bare=1&motion=reduced&surface=glass");
    await page.waitForSelector("html[data-ready]");
    const table = await elements(page);
    expect(table.filter((el) => el.row).length).toBeGreaterThanOrEqual(3);
    expect(table.filter((el) => el.glass).length).toBeGreaterThanOrEqual(1);
    await page.goto("/?item=card&bare=1&motion=reduced&surface=glass");
    await page.waitForSelector("html[data-ready]");
    const cards = await elements(page);
    expect(cards.filter((el) => el.name === "card" && el.glass).length).toBeGreaterThanOrEqual(3);
  });

  test("keeps a panel holding a blurred photo readable without a second blur", async ({ page }) => {
    await page.goto("/?item=card&bare=1&motion=reduced&surface=glass");
    await page.waitForSelector("html[data-ready]");
    const holder = page.locator('[data-pane]:has([data-ground="melt"])').first();
    expect(await blurOf(holder)).toBe("");
    expect(await alphaOf(holder)).toBeGreaterThanOrEqual(0.9);
  });
});

// Intent: the approved switch works as data-theme does: the nearest data-surface decides, at any depth.
test.describe("scope", () => {
  const brand = ":root { --merino-surface: rgb(12, 34, 56); --merino-card-border: rgb(1, 2, 3); }";

  test("follows the nearest of solid and glass regions nested in turn", async ({ page }) => {
    await openItem(page, "card");
    const target = page.locator(card).first();
    await target.evaluate((el) => {
      const chain = ["glass", "solid", "glass", "solid"];
      let up: HTMLElement = el as HTMLElement;
      const ancestors: HTMLElement[] = [];
      while (ancestors.length < chain.length) ancestors.unshift((up = up.parentElement!));
      ancestors.forEach((node, i) => node.setAttribute("data-surface", chain[i]!));
    });
    expect(await blurOf(target)).toBe("");
    await surface(target, "glass");
    expect(await blurOf(target)).toContain(GLASS);
  });

  // Intent: "main buttons solid". A filled badge keeps its fill even inside a part that names a
  // status colour for a state it is not in, as a Choice card does for an invalid field.
  test("keeps a filled danger badge solid inside a card title on dark glass", async ({ page }) => {
    await page.goto("/?item=choice-cards&bare=1&motion=reduced&pane=1&surface=glass&theme=dark");
    await page.waitForSelector("html[data-ready]");
    const fill = await page
      .locator('[data-slot="choice-card-title"]')
      .first()
      .evaluate((title) => {
        const badge = document.createElement("span");
        badge.className = "bg-danger text-danger-fg";
        title.append(badge);
        return getComputedStyle(badge).backgroundColor;
      });
    // The dark theme's solid danger, typed so a changed value has to be meant.
    expect(fill).toBe("oklch(0.555 0.2 26)");
  });

  test("leaves a solid card inside a glass panel with the theme file's colours", async ({
    page,
  }) => {
    await page.goto("/?item=card&bare=1&motion=reduced&pane=1&surface=glass");
    await page.waitForSelector("html[data-ready]");
    await page.addStyleTag({ content: brand });
    const target = page.locator(card).first();
    await surface(target, "solid");
    expect(await blurOf(target)).toBe("");
    expect(
      await target.evaluate((el) => {
        const style = getComputedStyle(el);
        return [style.backgroundColor, style.borderTopColor];
      }),
    ).toEqual(["rgb(12, 34, 56)", "rgb(1, 2, 3)"]);
  });

  test("keeps the hover fill and lift of an interactive card", async ({ page }) => {
    await page.goto("/?item=card&bare=1&motion=reduced&surface=glass");
    await page.waitForSelector("html[data-ready]");
    const target = page.locator('[data-slot="card"][data-interactive="true"]').first();
    const paint = () =>
      target.evaluate((el) => {
        const style = getComputedStyle(el);
        return { image: style.backgroundImage, shadow: style.boxShadow };
      });
    const rest = await paint();
    await target.hover({ position: { x: 8, y: 8 } });
    await expect.poll(async () => (await paint()).image).toContain("linear-gradient");
    await expect.poll(async () => (await paint()).shadow).not.toBe(rest.shadow);
  });

  test("fills a pressed card otherwise than a hovered one", async ({ page }) => {
    await page.goto("/?item=card&bare=1&motion=reduced&surface=glass");
    await page.waitForSelector("html[data-ready]");
    const target = page.locator('[data-slot="card"][data-interactive="true"]').first();
    const image = () => target.evaluate((el) => getComputedStyle(el).backgroundImage);
    await target.hover({ position: { x: 8, y: 8 } });
    await expect.poll(image).toContain("linear-gradient");
    const hovered = await image();
    await page.mouse.down();
    await expect.poll(image).not.toBe(hovered);
    await page.mouse.up();
  });

  test("keeps a solid card inside a dark panel of a light page dark", async ({ page }) => {
    await page.goto("/?item=card&bare=1&motion=reduced&pane=1&surface=glass&theme=light");
    await page.waitForSelector("html[data-ready]");
    const target = page.locator(card).first();
    await surface(target, "solid");
    await page
      .locator("[data-pane]")
      .first()
      .evaluate((el) => el.setAttribute("data-theme", "dark"));
    const [red] = (await backgroundOf(target)).match(/[\d.]+/g)!.map(Number);
    // oklch() reports lightness first, rgb() red: a dark surface is low either way.
    expect(red! > 1 ? red! / 255 : red).toBeLessThan(0.4);
  });

  test("gives the arrow of a popup inside a panel the popup's paint", async ({ page }) => {
    await page.goto("/?item=popover&bare=1&open=1&motion=reduced&pane=1&surface=glass");
    await page.waitForSelector("html[data-ready]");
    const popup = page.locator('[data-slot="popover"]').first();
    await expect(popup).toBeVisible();
    // As a popup mounted in a container inside the panel stands.
    await page.evaluate(() => {
      const positioner = document.querySelector('[data-slot="popover-positioner"]')!;
      positioner.removeAttribute("data-surface");
      document.querySelector("[data-pane]")!.append(positioner);
    });
    const arrow = page.locator('[data-slot="popover-arrow"] > span').first();
    expect(await alphaOf(popup)).toBeGreaterThanOrEqual(0.9);
    expect(await backgroundOf(arrow)).toBe(await backgroundOf(popup));
  });

  test("keeps the pinned bar of a scrolled short read opaque", async ({ page }) => {
    await page.goto("/?item=short-read&bare=1&motion=reduced&surface=glass&pane=1");
    await page.waitForSelector("html[data-ready]");
    await page.locator('[data-slot="short-read-slider"] input').first().focus();
    await page.keyboard.press("End");
    const bar = page.locator('[data-slot="short-read-bar"]').first();
    await bar.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top + 200));
    expect((await bar.boundingBox())!.y).toBeCloseTo(0, 0);
    expect(await alphaOf(bar)).toBe(1);
  });

  for (const id of ["popover", "tooltip", "hover-card"]) {
    test(`keeps the arrow of a glass ${id}, painted as its popup`, async ({ page }) => {
      await page.goto(`/?item=${id}&bare=1&open=1&motion=reduced&surface=glass`);
      await page.waitForSelector("html[data-ready]");
      if (id === "tooltip") {
        await page.locator('[data-slot="tooltip-trigger"]').nth(1).focus();
      }
      const arrow = page.locator(`[data-slot="${id}-arrow"]`).first();
      await expect(arrow.locator("span")).toBeVisible();
      const popup = page.locator(`[data-slot="${id}"]`).first();
      expect(await backgroundOf(arrow.locator("span"))).toBe(await backgroundOf(popup));
      expect(await blurOf(arrow.locator("span"))).toBe("");
    });
  }
});

// Intent: "menus, dialogs and tooltips that portal out take the surface of where they open".
const popups: { id: string; popup: string; open: (page: Page) => Promise<void> }[] = [
  {
    id: "popover",
    popup: '[data-slot="popover"]',
    open: (page) => page.locator('[data-slot="popover-trigger"]').first().click(),
  },
  {
    id: "dialog",
    popup: '[data-slot="dialog"]',
    open: (page) => page.locator('[data-slot="dialog-trigger"]').first().click(),
  },
  {
    id: "dropdown-menu",
    popup: '[data-slot="dropdown-menu"]',
    open: (page) => page.locator('[data-slot="dropdown-menu-trigger"]').first().click(),
  },
  {
    id: "select",
    popup: '[data-slot="select-popup"]',
    open: (page) => page.locator('[data-slot="select-trigger"]').first().click(),
  },
  {
    id: "tooltip",
    popup: '[data-slot="tooltip"]',
    open: (page) => page.locator('[data-slot="tooltip-trigger"]').first().focus(),
  },
  {
    id: "hover-card",
    popup: '[data-slot="hover-card"]',
    open: (page) => page.locator('[data-slot="hover-card-trigger"]').first().focus(),
  },
  {
    id: "context-menu",
    popup: '[data-slot="context-menu"]',
    open: (page) =>
      page.locator('[data-slot="context-menu-trigger"]').first().click({ button: "right" }),
  },
];

test.describe("portals", () => {
  for (const { id, popup, open } of popups) {
    test(`${id} is glass when opened from a glass region of a solid page`, async ({ page }) => {
      await openItem(page, id);
      await surface(page.getByTestId("stage"), "glass");
      await open(page);
      await expect(page.locator(popup).first()).toBeVisible();
      expect(await blurOf(page.locator(popup))).toContain(GLASS);
    });

    test(`${id} is solid when opened from a solid region of a glass page`, async ({ page }) => {
      await openItem(page, id);
      await surface(page.locator("html"), "glass");
      await surface(page.getByTestId("stage"), "solid");
      await open(page);
      await expect(page.locator(popup).first()).toBeVisible();
      expect(await blurOf(page.locator(popup))).toBe("");
    });
  }

  test("gives a submenu its menu's surface and keeps it while both close", async ({ page }) => {
    await openItem(page, "dropdown-menu");
    await surface(page.getByTestId("stage"), "glass");
    await page.locator('[data-slot="dropdown-menu-trigger"]').first().click();
    await page.getByRole("menuitem", { name: "Sort by" }).press("ArrowRight");
    const menus = page.locator(
      '[data-slot="dropdown-menu"], [data-slot="dropdown-menu-sub-content"]',
    );
    await expect(menus).toHaveCount(2);
    expect(await blurOf(menus.nth(1))).not.toBe("");
    // Longer than any run of this test, so the menus are still on their way out when they are read.
    await page.addStyleTag({ content: ":root * { transition-duration: 60s !important; }" });
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await expect(menus).toHaveCount(2);
    expect(await blurOf(menus.nth(0))).toContain(GLASS);
    expect(await blurOf(menus.nth(1))).not.toBe("");
  });
});

// Intent: "falls back to solid with prefers-reduced-transparency, prefers-contrast: more and forced
// colours", keeping what a theme file overrides.
const preferences = [
  { name: "reduced transparency", feature: "prefers-reduced-transparency", value: "reduce" },
  { name: "more contrast", feature: "prefers-contrast", value: "more" },
  { name: "forced colours", feature: "forced-colors", value: "active" },
];

test.describe("fallbacks", () => {
  for (const { name, feature, value } of preferences) {
    test(`draws exactly the solid page with ${name}`, async ({ page }) => {
      const session = await page.context().newCDPSession(page);
      await openItem(page, "card");
      await session.send("Emulation.setEmulatedMedia", { features: [{ name: feature, value }] });
      // A theme file may qualify its overrides by theme, and paint a part itself. A browser asked
      // for less transparency takes glass back rule by rule, which keeps the first kind only on
      // panels with no theme of their own.
      await page.addStyleTag({
        content:
          feature === "prefers-reduced-transparency"
            ? ":root { --merino-card-border: rgb(1, 2, 3); }"
            : '[data-theme="dark"] { --merino-card-border: rgb(1, 2, 3); } [data-slot="card"] { background-color: rgb(4, 5, 6); }',
      });
      await page.locator("[data-slot=card]").evaluateAll((cards) => {
        cards[0]!.setAttribute("data-theme", "dark");
        cards[1]!.setAttribute("data-accent", "rose");
        cards[2]!.setAttribute("data-surface", "solid");
      });
      const stage = page.getByTestId("stage");
      const solid = await stage.screenshot({ animations: "disabled" });
      await surface(page.locator("html"), "glass");
      expect(await blurOf(page.locator(card))).toBe("");
      expect((await stage.screenshot({ animations: "disabled" })).equals(solid)).toBe(true);
    });
  }
});

// Intent: "solid without backdrop-filter". No browser without it is run: the support condition of the
// built stylesheet is made false in place.
test("draws exactly the solid page where the browser cannot blur behind", async ({ page }) => {
  await openItem(page, "card");
  const stage = page.getByTestId("stage");
  const solid = await stage.screenshot({ animations: "disabled" });
  const replaced = await page.evaluate(() => {
    let count = 0;
    const walk = (sheet: CSSStyleSheet | CSSGroupingRule) => {
      [...sheet.cssRules].forEach((rule, i) => {
        if (rule instanceof CSSSupportsRule && rule.cssText.includes("--merino-glass-filter")) {
          const body = rule.cssText.slice(rule.cssText.indexOf("{"));
          sheet.deleteRule(i);
          sheet.insertRule(`@supports (merino: none) ${body}`, i);
          count += 1;
        } else if (rule instanceof CSSGroupingRule) walk(rule);
      });
    };
    [...document.styleSheets].forEach(walk);
    return count;
  });
  expect(replaced).toBeGreaterThanOrEqual(1);
  await surface(page.locator("html"), "glass");
  expect(await blurOf(page.locator(card))).toBe("");
  expect((await stage.screenshot({ animations: "disabled" })).equals(solid)).toBe(true);
});

// Intent: "a small free Backdrop part", which has to hold with no picture, narrow and right to left.
test("holds the Backdrop's words at 320 px, right to left, with no picture", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openItem(page, "backdrop");
  await page.evaluate(() => {
    document.documentElement.dir = "rtl";
    document.querySelectorAll('[data-slot="backdrop"] > img').forEach((img) => img.remove());
  });
  const panel = page.locator('[data-slot="backdrop-panel"]').first();
  expect(await blurOf(panel)).toContain(GLASS);
  const box = (await panel.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  expect(await lowestContrast(page, panel.locator("p").first())).toBeGreaterThanOrEqual(4.5);
});

// Intent: "glass pairs over all picture colours at 4.5:1 text, light and dark", read from the pixels.
test.describe("rendered contrast", () => {
  for (const theme of ["light", "dark"]) {
    for (const strength of ["clear", "balanced", "dense"]) {
      test(`text holds 4.5:1 on ${strength} glass over hard blocks, ${theme}`, async ({ page }) => {
        await page.goto(
          `/?item=card&bare=1&surface=glass&picture=blocks&strength=${strength}&theme=${theme}`,
        );
        await page.waitForSelector("html[data-ready]");
        // Without the picture behind it the readings below would pass over a plain page.
        expect(
          await page.evaluate(() => getComputedStyle(document.body).backgroundImage),
        ).toContain("data:image/svg+xml");
        for (const slot of ["card-title", "card-description", "card-content"]) {
          const text = page.locator(`${card} [data-slot="${slot}"]`).first();
          expect(await lowestContrast(page, text), slot).toBeGreaterThanOrEqual(4.5);
        }
      });
    }
  }
});

// Intent: the approved minimums hold where one theme stands inside the other, and for marks.
test.describe("rendered contrast of mixed themes and marks", () => {
  for (const [outer, inner] of [
    ["light", "dark"],
    ["dark", "light"],
  ] as const) {
    test(`text holds 4.5:1 on a ${inner} card inside a ${outer} panel`, async ({ page }) => {
      await page.goto(
        `/?item=card&bare=1&pane=1&surface=glass&picture=blocks&strength=clear&theme=${outer}`,
      );
      await page.waitForSelector("html[data-ready]");
      const target = page.locator(card).first();
      await target.evaluate((el, theme) => el.setAttribute("data-theme", theme), inner);
      for (const slot of ["card-title", "card-description", "card-content"]) {
        const text = target.locator(`[data-slot="${slot}"]`).first();
        expect(await lowestContrast(page, text), slot).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  for (const theme of ["light", "dark"]) {
    for (const [name, id, selector, paint] of [
      [
        "checkbox edge",
        "checkbox",
        '[data-slot="checkbox"][aria-checked="false"]',
        "border-top-color",
      ],
      ["switched-on track", "switch", '[data-slot="switch"][data-checked]', "background-color"],
    ] as const) {
      test(`the ${name} holds 3:1 on clear glass over hard blocks, ${theme}`, async ({ page }) => {
        await page.goto(
          `/?item=${id}&bare=1&pane=1&motion=reduced&surface=glass&picture=blocks&strength=clear&theme=${theme}`,
        );
        await page.waitForSelector("html[data-ready]");
        const mark = page.locator(`${selector}:not([data-disabled])`).first();
        expect(await lowestContrast(page, mark, paint)).toBeGreaterThanOrEqual(3);
      });
    }
  }
});

// Intent: every part stays readable on glass, so what hides a line on solid hides it on glass too,
// as docs/tokens.md states for data-cover.
test.describe("marks over lines", () => {
  for (const id of itemIds) {
    test(`${id} shows no line through a mark on glass`, async ({ page }) => {
      for (const pane of ["", "&pane=1"]) {
        await page.goto(`/?item=${id}&bare=1&motion=reduced&surface=glass&theme=dark${pane}`);
        await page.waitForSelector("html[data-ready]");
        // Theme and surface from the address fade in, and a half-faded fill still reads as solid.
        await settled(page);
        expect(await marksShowingALine(page)).toEqual([]);
      }
    });
  }
});

// Intent: what covers content on a solid page covers it on glass too (the task's "every component
// readable on glass").
test.describe("layers over content", () => {
  for (const id of itemIds) {
    test(`${id} shows nothing through a layer that covers on solid`, async ({ page }) => {
      for (const pane of ["", "&pane=1"]) {
        const open = async (surface: "solid" | "glass") => {
          await page.goto(
            `/?item=${id}&bare=1&open=1&motion=reduced&theme=dark&surface=${surface}${pane}`,
          );
          await page.waitForSelector("html[data-ready]");
          await settled(page);
        };
        await open("solid");
        const opaque = await opaqueLayers(page);
        await open("glass");
        expect(await layersShowingContent(page, opaque)).toEqual([]);
      }
    });
  }
});

// Intent: a floating bar lies over what it acts on, so inside a panel it covers that too.
test("a floating toolbar inside a glass panel hides what lies under it", async ({ page }) => {
  await page.goto("/?item=toolbar&bare=1&motion=reduced&surface=glass&theme=dark&pane=1");
  await page.waitForSelector("html[data-ready]");
  // The surface fades in, and a half-faded fill still reads as opaque.
  await settled(page);
  const bar = page.locator('[data-slot="toolbar"][data-look="floating"]').first();
  await expect.poll(() => alphaOf(bar)).toBeGreaterThanOrEqual(0.9);
});

// Intent: a selected row and an empty track are told from the panel on glass as on a solid page,
// where on light they stand about 10 and 25 levels of grey from it, and the ink accent's lighter
// tint on dark still lifts a selected row (review of the glass switch).
test("shows a selected row and an empty track on glass", async ({ page }) => {
  const open = async (view: string, theme = "light") => {
    await page.goto(`/?${view}&bare=1&motion=reduced&surface=glass&theme=${theme}&picture=fog`);
    await page.waitForSelector("html[data-ready]");
    await settled(page);
  };
  /** The mean grey level, 0 to 255, of a few drawn pixels, which evens out the grain. */
  const greyAt = async (x: number, y: number): Promise<number> => {
    const shot = await page.screenshot({ clip: { x, y, width: 8, height: 4 } });
    return page.evaluate(
      async (png) => {
        const bitmap = await createImageBitmap(await (await fetch(png)).blob());
        const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d")!;
        context.drawImage(bitmap, 0, 0);
        const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height);
        let sum = 0;
        for (let i = 0; i < data.length; i += 4)
          sum += 0.2126 * data[i]! + 0.7152 * data[i + 1]! + 0.0722 * data[i + 2]!;
        return sum / (data.length / 4);
      },
      `data:image/png;base64,${shot.toString("base64")}`,
    );
  };

  await open("item=table&example=totals");
  const rows = page.locator('tbody [data-slot="table-row"]');
  /** How much darker the selected row is drawn than the row under it. */
  const rowStep = async () => {
    const chosen = (await rows.nth(1).boundingBox())!;
    const beside = (await rows.nth(2).boundingBox())!;
    return (
      (await greyAt(beside.x + 2, beside.y + beside.height / 2)) -
      (await greyAt(chosen.x + 2, chosen.y + chosen.height / 2))
    );
  };
  expect(await rowStep()).toBeGreaterThanOrEqual(6);
  await open("item=table&example=totals", "dark");
  expect(await rowStep()).toBeLessThanOrEqual(-4);
  await open("item=table&example=totals");

  await open("item=meter&example=sizes&pane=1");
  const track = (await page.locator('[data-slot="meter-track"]').last().boundingBox())!;
  const x = track.x + track.width * 0.8;
  const trackStep =
    (await greyAt(x, track.y - 6)) - (await greyAt(x, track.y + track.height / 2 - 2));
  expect(trackStep).toBeGreaterThanOrEqual(14);
});

describeCoveringPaints([
  {
    name: "Avatar's status ring",
    view: "item=avatar&pane=1",
    target: '[data-slot="avatar-status"]',
    paint: "--tw-ring-color",
  },
  {
    name: "Indicator's ring",
    view: "item=indicator&pane=1",
    target: '[data-slot="indicator-badge"]',
    paint: "--tw-ring-color",
  },
]);

// Intent: a part that stands on its own as a card is a panel, and glass like the others.
test.describe("enclosures", () => {
  for (const [id, selector] of [["code-editor", '[data-slot="code-editor-box"]']] as const) {
    test(`${id} blurs once as a panel`, async ({ page }) => {
      await readyOnGlass(page, `item=${id}`);
      expect(await blurOf(page.locator(selector).first())).toContain(GLASS);
    });
  }
});

// Intent: a locked Code editor keeps its locked line on a solid page, also when it has an error.
test("a locked editor with an error draws the locked line on solid", async ({ page }) => {
  await page.goto("/?item=code-editor&example=refused-and-locked&bare=1&motion=reduced");
  await page.waitForSelector("html[data-ready]");
  const drawn = await page.locator('[data-slot="code-editor-box"]').evaluate((box) => {
    const resolve = (token: string) => {
      const probe = document.createElement("i");
      probe.style.color = `var(${token})`;
      box.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    };
    return {
      line: getComputedStyle(box).borderTopColor,
      locked: resolve("--merino-control-edge"),
      refused: resolve("--merino-danger"),
    };
  });
  expect(drawn.locked).not.toBe(drawn.refused);
  expect(drawn.line).toBe(drawn.locked);
});

// Intent: code keeps 4.5:1 and a refused field keeps a 3:1 outline on the clearest glass.
test.describe("colours on clear glass", () => {
  for (const theme of ["light", "dark"]) {
    test(`code's names, strings and numbers hold 4.5:1, ${theme}`, async ({ page }) => {
      await openOnClearGlass(page, "item=code-editor&example=checked-settings", theme);
      for (const colour of ["name", "string", "number"]) {
        const word = page.locator(`[data-slot="code-editor-lines"] .text-code-${colour}`).first();
        expect(await lowestContrast(page, word), colour).toBeGreaterThanOrEqual(4.5);
      }
    });

    test(`refused code keeps its outline, ${theme}`, async ({ page }) => {
      await openOnClearGlass(page, "item=code-editor&example=checked-settings", theme);
      const area = page.locator("textarea").first();
      await area.fill("{");
      await area.blur();
      // The line fades from the focus colour, and a half-faded one reads as another.
      await settled(page);
      const box = page.locator('[data-slot="code-editor-box"]').first();
      await expect(page.locator('[data-slot="code-editor"]').first()).toHaveAttribute(
        "data-state",
        "invalid",
      );
      // The code and its message stand in the box and would be read as ground behind its line.
      await page.addStyleTag({
        content: '[data-slot="code-editor-box"] * { visibility: hidden !important; }',
      });
      expect(await lowestContrast(page, box, "border-top-color")).toBeGreaterThanOrEqual(3);
    });
  }
});
