import { expect, test, type Locator, type Page } from "@playwright/test";
import { controlLine, openItem, settled, themes } from "./helpers";

// Intent: "Every control without an outline draws a transparent border" for Windows high contrast mode,
// and "full outlines return when a system asks for more contrast" (docs/tokens.md, The soft style).

const controls = [
  { item: "button", name: "a button", selector: '[data-slot="button"]' },
  { item: "text-field", name: "a field", selector: '[data-slot="field"]' },
  { item: "switch", name: "a switch", selector: '[data-slot="switch"]' },
  { item: "switch", name: "a switch's dot", selector: '[data-slot="switch-thumb"]' },
  // Its edge is on ::after, so the input inside keeps the thumb's whole size.
  {
    item: "slider",
    name: "a slider's thumb",
    selector: '[data-slot="slider-thumb"]',
    pseudo: "::after",
  },
  { item: "kbd", name: "a key label", selector: '[data-slot="kbd-key"]' },
  { item: "toggle", name: "a toggle group", selector: '[data-slot="toggle-group"]' },
  { item: "toolbar", name: "a toolbar", selector: '[data-slot="toolbar"]' },
  {
    item: "toggle",
    name: "a toggle in a group",
    selector: '[data-slot="toggle-group"] button:not([data-pressed])',
  },
  {
    item: "slider",
    name: "a slider's track",
    selector: '[data-slot="slider-track"]',
    pseudo: "::after",
  },
  {
    item: "tabs",
    name: "a tab",
    selector: '[data-slot="tabs-tab"]:not([data-active])',
    pseudo: "::after",
  },
  { item: "calendar", name: "a calendar's arrow", selector: '[data-slot="calendar-nav"]' },
  { item: "calendar", name: "a calendar's day", selector: '[data-slot="calendar-day"]' },
  { item: "date-picker", name: "a date's button", selector: '[data-slot="date-picker-trigger"]' },
  { item: "time-field", name: "a time's button", selector: '[data-slot="time-field-trigger"]' },
  { item: "combobox", name: "a combobox's button", selector: '[data-slot="combobox-trigger"]' },
  {
    item: "password-field",
    name: "a password's show button",
    selector: '[data-slot="password-field-toggle"]',
  },
  {
    item: "model-picker",
    name: "an effort level",
    selector: '[data-slot="model-picker-effort"] [data-unchecked]',
  },
  {
    item: "answer-feedback",
    name: "a thumb",
    selector: '[data-slot="answer-feedback-thumbs"] button',
  },
  {
    item: "pagination",
    name: "a page number",
    selector: '[data-slot="pagination"] a:not([aria-current])',
  },
  // Intent: "menus and dialogs lose their outline", "tables lose the outer box line" and code sits on the
  // soft fill (the approved soft style).
  { item: "table", name: "a table's box", selector: '[data-slot="table"]' },
  { item: "code-block", name: "a code block", selector: '[data-slot="code-block"]' },
  { item: "dropdown-menu", name: "a menu", selector: '[data-slot="dropdown-menu"]', open: true },
  { item: "dialog", name: "a dialog", selector: '[data-slot="dialog"]', open: true },
  { item: "popover", name: "a popover", selector: '[data-slot="popover"]', open: true },
];

interface Chosen {
  item: string;
  name: string;
  /** What a person does first, where nothing is chosen on arrival. */
  choose?: (page: Page) => Promise<void>;
  on: string;
  off: string;
  pseudo: string | null;
  property: string;
}

const slot = (page: Page, name: string) => page.locator(`[data-slot="${name}"]`).first();

// Intent: forced colours keep what is chosen apart from what is not; a fill alone is painted over there
// (docs/tokens.md, The soft style).
const chosen: Chosen[] = [
  {
    item: "toggle",
    name: "a pressed toggle in a group",
    on: '[data-slot="toggle-group"] button[data-pressed]',
    off: '[data-slot="toggle-group"] button:not([data-pressed])',
    pseudo: null,
    property: "background-color",
  },
  {
    item: "tabs",
    name: "the open tab",
    on: '[data-slot="tabs-tab"][data-active]',
    off: '[data-slot="tabs-tab"]:not([data-active])',
    pseudo: "::after",
    property: "border-top-color",
  },
  {
    item: "date-picker",
    name: "a chosen quick pick",
    choose: async (page) => {
      await slot(page, "date-picker-trigger").click();
      await page.getByRole("button", { name: "Today", exact: true }).click();
      await slot(page, "date-picker-trigger").click();
    },
    on: '[data-slot="date-picker-chip"][aria-pressed="true"]',
    off: '[data-slot="date-picker-chip"][aria-pressed="false"]',
    pseudo: null,
    property: "background-color",
  },
  {
    item: "calendar",
    name: "a chosen day",
    on: '[data-slot="calendar-day"][data-selected]',
    off: '[data-slot="calendar-day"]:not([data-selected])',
    pseudo: null,
    property: "background-color",
  },
  {
    item: "pagination",
    name: "the current page",
    on: '[data-slot="pagination"] [data-current]',
    off: '[data-slot="pagination"] a:not([aria-current])',
    pseudo: null,
    property: "background-color",
  },
  {
    item: "model-picker",
    name: "the chosen effort",
    on: '[data-slot="model-picker-effort"] [data-checked]',
    off: '[data-slot="model-picker-effort"] [data-unchecked]',
    pseudo: null,
    property: "background-color",
  },
  {
    item: "answer-feedback",
    name: "a pressed thumb",
    choose: (page) => slot(page, "answer-feedback-thumbs").getByRole("button").first().click(),
    on: '[data-slot="answer-feedback-thumbs"] button[data-pressed]',
    off: '[data-slot="answer-feedback-thumbs"] button:not([data-pressed])',
    pseudo: null,
    property: "background-color",
  },
  {
    item: "answer-feedback",
    name: "a picked reason",
    choose: async (page) => {
      await slot(page, "answer-feedback-thumbs").getByRole("button").last().click();
      await slot(page, "answer-feedback-panel").getByRole("button", { name: "Too long" }).click();
    },
    on: '[data-slot="answer-feedback-panel"] button[data-pressed]',
    off: '[data-slot="answer-feedback-panel"] button[aria-pressed="false"]',
    pseudo: null,
    property: "background-color",
  },
  {
    item: "radio-group",
    name: "a chosen radio's dot",
    on: '[data-slot="radio"] [data-slot="radio-indicator"][data-checked]',
    off: '[data-slot="radio"] [data-slot="radio-indicator"][data-unchecked]',
    pseudo: null,
    property: "background-color",
  },
  {
    item: "choice-cards",
    name: "a chosen card's dot",
    on: '[data-slot="choice-card-mark"] [data-checked]',
    off: '[data-slot="choice-card-mark"] [data-unchecked]',
    pseudo: null,
    property: "background-color",
  },
];

for (const { item, name, choose, on, off, pseudo, property } of chosen) {
  test(`${name} stands apart in forced colours`, async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await openItem(page, item);
    await settled(page);
    await choose?.(page);
    await settled(page);
    // Highlight as this system paints it. A fill that is merely different may be the page's own colour
    // there, which is as unseen as none.
    const highlight = await page.evaluate(() => {
      const probe = document.body.appendChild(document.createElement("div"));
      probe.style.cssText = "forced-color-adjust: none; color: Highlight";
      const colour = getComputedStyle(probe).color;
      probe.remove();
      return colour;
    });
    const read = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate(
          (element, [pseudo, property]) =>
            getComputedStyle(element, pseudo).getPropertyValue(property),
          [pseudo, property] as const,
        );
    expect(await read(on)).toBe(highlight);
    expect(await read(off)).not.toBe(highlight);
  });
}

const edge = (control: Locator, pseudo?: string) =>
  control.evaluate((element, pseudo) => {
    const style = getComputedStyle(element, pseudo);
    return { width: style.borderTopWidth, color: style.borderTopColor };
  }, pseudo ?? null);

const unseen = "rgba(0, 0, 0, 0)";

const openers: Record<string, string> = {
  "dropdown-menu": "dropdown-menu-trigger",
  dialog: "dialog-trigger",
  popover: "popover-trigger",
};

async function openControl(page: Page, item: string, open: boolean | undefined, theme?: string) {
  await openItem(page, item, { theme });
  await settled(page);
  if (open) await slot(page, openers[item]!).click();
  await settled(page);
}

for (const { item, name, selector, pseudo, open } of controls) {
  test(`${name} has no outline, and forced colours give it one`, async ({ page }) => {
    await openControl(page, item, open);
    const control = page.locator(selector).first();
    // A field may show its own edge at rest; the others must not.
    if (item !== "text-field") expect((await edge(control, pseudo)).color).toBe(unseen);
    await page.emulateMedia({ forcedColors: "active" });
    const forced = await edge(control, pseudo);
    expect(forced.width).toBe("1px");
    expect(forced.color).not.toBe(unseen);
  });
}

for (const theme of themes) {
  for (const { item, name, selector, pseudo, open } of controls.filter(
    (control) => control.name !== "a switch's dot",
  )) {
    test(`${name} gets a full outline for more contrast, ${theme}`, async ({ page }) => {
      await page.emulateMedia({ contrast: "more" });
      await openControl(page, item, open, theme);
      expect((await edge(page.locator(selector).first(), pseudo)).color).toBe(controlLine[theme]);
    });
  }
}

// Intent: full outlines return for more contrast (docs/tokens.md, The soft style), on a chosen
// quick pick as much as on the others.
for (const theme of themes) {
  test(`a chosen quick pick keeps its outline for more contrast, ${theme}`, async ({ page }) => {
    await page.emulateMedia({ contrast: "more" });
    await openItem(page, "date-picker", { theme });
    await settled(page);
    const trigger = page.locator('[data-slot="date-picker-trigger"]').first();
    const today = page.getByRole("button", { name: "Today", exact: true });
    await trigger.click();
    await today.click();
    await trigger.click();
    await expect(today).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => edge(today)).toEqual({ width: "1px", color: controlLine[theme] });
  });
}

// Intent: full outlines return for more contrast (docs/tokens.md, The soft style), on a picked reason as
// much as on the others.
for (const theme of themes) {
  test(`a picked reason keeps its outline for more contrast, ${theme}`, async ({ page }) => {
    await page.emulateMedia({ contrast: "more" });
    await openItem(page, "answer-feedback", { theme });
    await settled(page);
    await slot(page, "answer-feedback-thumbs").getByRole("button").last().click();
    const reason = slot(page, "answer-feedback-panel").getByRole("button", { name: "Too long" });
    await reason.click();
    await expect(reason).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => edge(reason)).toEqual({ width: "1px", color: controlLine[theme] });
  });
}

// Intent: "A switch that is off is a small dot that grows"; pressed, the dot widens towards where it will
// go, and "reduced motion stops all movement" (the approved soft style).
const switches = [
  { dir: "ltr", motion: "full", width: 18, left: 13, right: 3 },
  { dir: "rtl", motion: "full", width: 18, left: 3, right: 13 },
  { dir: "ltr", motion: "reduced", width: 14, left: 17, right: 3 },
  { dir: "rtl", motion: "reduced", width: 14, left: 3, right: 17 },
];

for (const { dir, motion, width, left, right } of switches) {
  test(`a pressed switch keeps its dot inside the track, ${dir}, ${motion} motion`, async ({
    page,
  }) => {
    await openItem(page, "switch", { motion });
    await page.evaluate((dir) => (document.documentElement.dir = dir), dir);
    await settled(page);
    const control = page.getByRole("switch", { name: "Email notifications" });
    await control.hover();
    await page.mouse.down();
    await expect
      .poll(() =>
        control.evaluate((track) => {
          const outer = track.getBoundingClientRect();
          const dot = track.querySelector('[data-slot="switch-thumb"]')!.getBoundingClientRect();
          return {
            width: Math.round(dot.width),
            left: Math.round(dot.left - outer.left),
            right: Math.round(outer.right - dot.right),
          };
        }),
      )
      .toEqual({ width, left, right });
    await page.mouse.up();
  });
}
