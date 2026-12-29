import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { brandTheme } from "../../../packages/tokens/src/brand.js";

// Intent: a theme file made from a brand colour, imported after merino-ui.css, draws the colours the
// contrast check measured, and a pale colour gets a thin edge on the main button on light only.

const foundation = readFileSync(
  new URL("../../../registry/foundation/merino-ui-foundation/merino-ui.css", import.meta.url),
  "utf8",
);

const button = (id: string) =>
  `<button id="${id}" style="background: var(--merino-button-primary-bg); color: var(--merino-accent-fg); box-shadow: var(--merino-button-primary-shadow)">Save</button>`;

/** One button on the page, one in a dark part, one in a jade part and one in a light part of each. */
const parts = `${button("page")}
  <div data-theme="dark">${button("in-dark")}<div data-theme="light">${button("light-in-dark")}</div></div>
  <div data-theme="light">${button("in-light")}</div>
  <div data-accent="jade">${button("in-jade")}<div data-theme="light">${button("light-in-jade")}</div></div>`;

async function load(page: Page, css: string, html = "") {
  await page.setContent(
    `<!doctype html><html ${html}><head><style>${foundation}</style><style>${css}</style></head><body>${parts}</body></html>`,
  );
}

const drawn = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate((element) => {
    const style = getComputedStyle(element);
    return { fill: style.backgroundColor, label: style.color, shadow: style.boxShadow };
  });

test("navy stays navy on light and is lifted on every kind of dark", async ({ page }) => {
  const { css } = brandTheme({ accent: "#1e3a5f" });
  const navy = "rgb(30, 58, 95)";
  const lifted = "rgb(47, 75, 113)";

  await load(page, css);
  expect((await drawn(page, "page")).fill).toBe(navy);
  expect((await drawn(page, "in-dark")).fill).toBe(lifted);
  expect((await drawn(page, "light-in-dark")).fill).toBe(navy);

  await load(page, css, 'data-theme="dark"');
  expect((await drawn(page, "page")).fill).toBe(lifted);
  expect((await drawn(page, "in-light")).fill).toBe(navy);

  await page.emulateMedia({ colorScheme: "dark" });
  await load(page, css);
  expect((await drawn(page, "page")).fill).toBe(lifted);
});

test("a part with its own accent keeps it under a brand theme", async ({ page }) => {
  await load(page, brandTheme({ accent: "#1e3a5f" }).css);
  expect((await drawn(page, "in-jade")).fill).toBe("oklch(0.547 0.108 170)");
});

test("a pale button has its edge on light only", async ({ page }) => {
  const { css } = brandTheme({ accent: "#ffe14d" });
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const html of ["", 'data-theme="light"', 'data-theme="dark"']) {
      const pageTheme = /data-theme="(\w+)"/.exec(html)?.[1] ?? scheme;
      const themes = {
        page: pageTheme,
        "in-dark": "dark",
        "light-in-dark": "light",
        "in-light": "light",
        "in-jade": "jade",
        "light-in-jade": "jade",
      };
      await load(page, "", html);
      const usual: Record<string, string> = {};
      for (const id of Object.keys(themes)) usual[id] = (await drawn(page, id)).shadow;
      await load(page, css, html);
      for (const [id, theme] of Object.entries(themes)) {
        const { shadow } = await drawn(page, id);
        const at = `${scheme} scheme, <html ${html}>, ${id}`;
        if (theme === "light") {
          // One inset line, without the white highlight the usual shadow carries.
          expect(shadow, at).toMatch(/^[a-z]+\([^)]*\) 0px 0px 0px 1px inset$/);
        } else {
          expect(shadow, at).toBe(usual[id]);
        }
      }
    }
  }
});

// Colours at the rule's edges: forest, pale, the grey that moves, near-black, and one by Delete's red.
for (const color of ["#2f5d50", "#ffe14d", "#7a7a7a", "#000000", "#e2001a"]) {
  test(`the file for ${color} draws every colour that was measured`, async ({ page }) => {
    const theme = brandTheme({ accent: color });
    for (const mode of ["light", "dark"] as const) {
      await load(page, theme.css, `data-theme="${mode}"`);
      const off = await page.evaluate(
        (roles) => {
          const canvas = document.createElement("canvas").getContext("2d", {
            willReadFrequently: true,
          })!;
          const probe = document.body.appendChild(document.createElement("i"));
          const pixel = (value: string) => {
            probe.style.backgroundColor = value;
            canvas.clearRect(0, 0, 1, 1);
            canvas.fillStyle = getComputedStyle(probe).backgroundColor;
            canvas.fillRect(0, 0, 1, 1);
            return [...canvas.getImageData(0, 0, 1, 1).data];
          };
          return roles.flatMap(([token, value]) => {
            const got = pixel(`var(--merino-${token})`);
            const want = pixel(value);
            // A translucent pixel comes back off by one level from the canvas's own alpha rounding.
            return got.some((channel, i) => Math.abs(channel - want[i]!) > 2)
              ? [`${token}: ${got.join(" ")}, expected ${want.join(" ")}`]
              : [];
          });
        },
        Object.entries(theme.roles[mode]).filter(([token]) => !token.endsWith("shadow")),
      );
      expect(off, mode).toEqual([]);
    }
  });
}
