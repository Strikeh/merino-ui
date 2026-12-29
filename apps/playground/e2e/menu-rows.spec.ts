import { expect, test, type Page } from "@playwright/test";
import { openItem, settled, themes } from "./helpers";
import { describeMenu, type Menu } from "./menu-rows";

const click = (slot: string) => (page: Page) =>
  page.locator(`[data-slot="${slot}"]`).first().click();

const menus: Record<string, Menu> = {
  combobox: {
    panel: "combobox-popup",
    row: "combobox-item",
    open: click("combobox-input"),
    openKeys: ["Tab", "ArrowDown"],
    toRow: "ArrowDown",
  },
  "context-menu": {
    panel: "context-menu",
    row: "context-menu-item",
    open: (page) =>
      page.locator('[data-slot="context-menu-trigger"]').first().click({ button: "right" }),
    openKeys: ["Tab", "Shift+F10"],
    toRow: "ArrowDown",
  },
  "dropdown-menu": {
    panel: "dropdown-menu",
    row: "dropdown-menu-item",
    open: click("dropdown-menu-trigger"),
    openKeys: ["Tab", "Enter"],
  },
  "model-picker": {
    panel: "model-picker-popup",
    row: "model-picker-item",
    open: click("model-picker-trigger"),
    openKeys: ["Tab", "Enter"],
    toRow: "ArrowDown",
  },
  "navigation-menu": {
    panel: "navigation-menu-popup",
    row: "navigation-menu-panel-link",
    open: click("navigation-menu-trigger"),
    openKeys: ["Tab", "Enter"],
    toRow: "Tab",
    lit: ":focus-visible",
  },
  select: {
    panel: "select-popup",
    row: "select-item",
    open: click("select-trigger"),
    openKeys: ["Tab", "Enter"],
    toRow: "ArrowUp",
  },
  "time-field": {
    panel: "time-field-popup",
    row: "time-field-item",
    open: click("time-field-input"),
    openKeys: ["Tab", "ArrowDown"],
    toRow: "ArrowDown",
  },
};

for (const [id, menu] of Object.entries(menus)) describeMenu(id, menu);

// Intent: the request leaves the colour of the danger row as it is, so the quieter hover may not reach it.
for (const theme of themes)
  test(`dropdown-menu: a hovered danger row keeps its own tint, ${theme}`, async ({ page }) => {
    await openItem(page, "dropdown-menu", { theme });
    await click("dropdown-menu-trigger")(page);
    const danger = page.locator('[data-slot="dropdown-menu-item"][data-tone="danger"]');
    await danger.hover();
    await settled(page);
    const tint = await page.evaluate(() => {
      const probe = document.body.appendChild(document.createElement("i"));
      probe.style.backgroundColor = "var(--merino-danger-subtle)";
      return getComputedStyle(probe).backgroundColor;
    });
    await expect(danger).toHaveCSS("background-color", tint);
  });
