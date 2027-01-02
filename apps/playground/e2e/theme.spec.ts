import { expect, test, type Page } from "@playwright/test";
import { accents, itemData, itemIds, openItem, settled, type Probe } from "./helpers";

async function computed(page: Page, probe: Probe): Promise<string> {
  return page
    .locator(probe.selector)
    .first()
    .evaluate(
      (element, property) => getComputedStyle(element).getPropertyValue(property),
      probe.property,
    );
}

/** A colour the browser reports as `color(srgb …)`, as it does for a mix, written as `rgb()`. */
const asRgb = (value: string) =>
  value.replace(
    /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)\)$/,
    (_, ...channels: string[]) =>
      `rgb(${channels
        .slice(0, 3)
        .map((channel) => Math.round(Number(channel) * 255))
        .join(", ")})`,
  );

for (const id of itemIds) {
  test.describe(`${id} theming`, () => {
    test("follows the theme and a hook override set on an ancestor", async ({ page }) => {
      await openItem(page, id, { theme: "light", open: true });
      await settled(page);
      const { themeProbe: probe } = await itemData(page, id);
      const light = await computed(page, probe);
      await openItem(page, id, { theme: "dark", open: true });
      await settled(page);
      if (probe.themed !== false) expect(await computed(page, probe)).not.toBe(light);

      const isShadow = probe.property === "box-shadow";
      const override = isShadow ? "11px 12px 13px 14px rgb(1, 2, 3)" : "rgb(1, 2, 3)";
      await page.evaluate(
        ([hook, value]) =>
          document.documentElement.style.setProperty(hook as string, value as string),
        [probe.hook, override],
      );
      // Colours transition, so wait for the browser to settle on the override.
      const settledValue = expect.poll(async () => asRgb(await computed(page, probe)));
      if (isShadow) await settledValue.toContain("rgb(1, 2, 3) 11px 12px 13px 14px");
      else await settledValue.toBe("rgb(1, 2, 3)");
    });

    test("recolours in every accent when the probe is accent-driven", async ({ page }) => {
      await openItem(page, id, { open: true });
      const { themeProbe: probe } = await itemData(page, id);
      test.skip(!probe.accent, "this item's probe does not follow the accent");
      const seen = new Set<string>();
      for (const accent of accents) {
        await openItem(page, id, { accent, open: true });
        await settled(page);
        seen.add(await computed(page, probe));
      }
      expect(seen.size).toBe(accents.length);
    });
  });
}

// Intent: "All switches work on `:root` or on any subtree, so a page can mix themes" (docs/tokens.md).
// The values are each accent's text colour: step 700 of its scale on light and 300 on dark; Default
// takes neutral 950 and 50.
const accentText = {
  neutral: { light: "oklch(0.205 0.007 255)", dark: "oklch(0.983 0.005 255)" },
  azure: { light: "oklch(0.48 0.084 214)", dark: "oklch(0.825 0.145 214)" },
  glacier: { light: "oklch(0.484 0.104 236)", dark: "oklch(0.825 0.101 236)" },
  cobalt: { light: "oklch(0.5 0.21 262)", dark: "oklch(0.825 0.087 262)" },
  iris: { light: "oklch(0.512 0.21 286)", dark: "oklch(0.825 0.091 286)" },
  heather: { light: "oklch(0.512 0.21 310)", dark: "oklch(0.825 0.117 310)" },
  rose: { light: "oklch(0.512 0.206 4)", dark: "oklch(0.825 0.103 4)" },
  ember: { light: "oklch(0.504 0.137 48)", dark: "oklch(0.825 0.106 48)" },
  meadow: { light: "oklch(0.476 0.131 150)", dark: "oklch(0.825 0.15 150)" },
  jade: { light: "oklch(0.48 0.095 170)", dark: "oklch(0.825 0.15 170)" },
};

/** The accent text colour in the innermost of these nested sections, with the accent on it or on a part of it. */
function accentTextIn(page: Page, sections: readonly string[], accent: string) {
  return page.evaluate(
    ([sections, accent]) => {
      const add = (parent: Element, data: Record<string, string>) => {
        const element = parent.appendChild(document.createElement("div"));
        Object.assign(element.dataset, data);
        return element;
      };
      const read = (themes: readonly string[], last: Record<string, string>) => {
        const outer = add(document.body, {});
        const inner = themes.reduce<Element>((parent, theme) => add(parent, { theme }), outer);
        const text = add(add(inner, last), {});
        text.style.color = "var(--merino-accent-text)";
        const { color } = getComputedStyle(text);
        outer.remove();
        return color;
      };
      const theme = sections.at(-1) ?? "";
      return {
        onSection: read(sections.slice(0, -1), { theme, accent }),
        onPart: read(sections, { accent }),
      };
    },
    [sections, accent] as const,
  );
}

test.describe("a theme on part of a page", () => {
  for (const [root, sections, nearest] of [
    ["light", ["dark"], "dark"],
    ["light", ["dark", "light"], "light"],
    ["light", ["dark", "light", "dark"], "dark"],
    ["dark", ["light"], "light"],
    ["dark", ["light", "dark"], "dark"],
  ] as const) {
    test(`gives every accent the nearest theme's colours: ${[root, ...sections].join(" > ")}`, async ({
      page,
    }) => {
      await openItem(page, "button", { theme: root });
      for (const accent of accents) {
        const expected = accentText[accent][nearest];
        expect
          .soft(await accentTextIn(page, sections, accent), accent)
          .toEqual({ onSection: expected, onPart: expected });
      }
    });
  }

  test("keeps Default's main button apart from a dark section on a light page", async ({
    page,
  }) => {
    await openItem(page, "button", { theme: "light" });
    await page.getByTestId("stage").evaluate((stage) => {
      stage.dataset["theme"] = "dark";
      stage.dataset["accent"] = "neutral";
    });
    const button = page.getByRole("button", { name: "Primary action" }).first();
    await expect(button).toHaveCSS("background-color", "oklch(0.983 0.005 255)");
    await expect(button).toHaveCSS("color", "oklch(0.17 0.006 255)");
  });
});
