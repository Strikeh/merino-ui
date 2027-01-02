import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { brandItem } from "../../../packages/tokens/src/brand-record.js";
import { brandTheme } from "../../../packages/tokens/src/brand.js";
import { buildThemeCss } from "../../../packages/tokens/src/theme.js";

// Intent: a theme file made from a brand colour, imported after merino-ui.css, draws the colours the
// contrast check measured, and a pale colour gets a thin edge on the main button on light only.

const foundation = readFileSync(
  new URL("../../../registry/foundation/merino-ui-foundation/merino-ui.css", import.meta.url),
  "utf8",
);

const milliseconds = (value: string) =>
  Math.round(parseFloat(value) * (/^[\d.]+ms/.test(value) ? 1 : 1000));

const foldTime = (element: Element) => {
  const value = getComputedStyle(element).getPropertyValue("--merino-open-fold-time").trim();
  return Math.round(parseFloat(value) * (value.endsWith("ms") ? 1 : 1000));
};

/** Fold, grow, rise, slide and swap, the opening time before the closing one. */
const openCloseTimes = async (page: Page) =>
  (
    await page
      .locator("html")
      .evaluate((root) =>
        ["open-fold-time", "close-fold-time"]
          .concat(
            ["grow", "rise", "slide", "swap"].flatMap((kind) => [`open-${kind}`, `close-${kind}`]),
          )
          .map((name) => getComputedStyle(root).getPropertyValue(`--merino-${name}`).trim()),
      )
  ).map(milliseconds);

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

// Intent (approved plan, less motion): a theme file's own motion values hold where motion is full and
// never bring motion back where less of it is asked for.
test("a theme's own fold time gives way to reduced motion", async ({ page }) => {
  const { css } = buildThemeCss({ overrides: { light: { "open-fold-time": "900ms" } } });
  const time = async (system: "reduce" | "no-preference", motion?: "full" | "reduced") => {
    await page.emulateMedia({ reducedMotion: system });
    await load(page, css, motion ? `data-motion="${motion}"` : "");
    return page.locator("html").evaluate(foldTime);
  };
  expect(await time("no-preference")).toBe(900);
  expect(await time("no-preference", "reduced")).toBe(120);
  expect(await time("reduce")).toBe(120);
  expect(await time("reduce", "full")).toBe(900);
});

// The closest data-motion decides, whichever way round the two switches are.
test("a theme's own fold time follows the closest motion switch", async ({ page }) => {
  const { css } = buildThemeCss({ overrides: { dark: { "open-fold-time": "900ms" } } });
  const inner = async (system: "reduce" | "no-preference", outer: string, own: string) => {
    await page.emulateMedia({ reducedMotion: system });
    await page.setContent(
      `<style>${foundation}</style><style>${css}</style><div data-motion="${outer}"><div id="in" data-theme="dark" data-motion="${own}"></div></div>`,
    );
    return page.locator("#in").evaluate(foldTime);
  };
  expect(await inner("reduce", "full", "reduced")).toBe(120);
  expect(await inner("no-preference", "full", "reduced")).toBe(120);
  expect(await inner("reduce", "reduced", "full")).toBe(900);
  expect(await inner("no-preference", "reduced", "full")).toBe(900);
});

// Intent (approved plan, values): the feel a theme file names applies its own open and close times.
test("a theme's motion feel applies its open and close times", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await load(page, buildThemeCss({ motionFeel: "lively" }).css);
  expect(await openCloseTimes(page)).toEqual([414, 276, 276, 161, 368, 230, 460, 299, 230, 230]);
});

// Intent (approved plan, values): a brand install brings the foundation, which holds the values, and
// the brand's own file leaves them as they are.
test("a brand install has the foundation's open and close times", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const item = brandItem(
    {
      name: "Halden",
      color: "#1e3a5f",
      radius: 10,
      density: "standard",
      font: "manrope",
      heading: "manrope",
    },
    { site: "https://docs.example.test" },
  );
  expect(item.registryDependencies).toEqual([
    "https://docs.example.test/r/merino-ui-foundation.json",
  ]);
  await load(page, item.files[0]!.content);
  expect(await openCloseTimes(page)).toEqual([360, 240, 240, 140, 320, 200, 400, 260, 200, 200]);
});

// Intent (request): a theme's own times reach a part of the page that has that theme, at any depth of
// motion switches, in the split values and in the shorthand a part may move on.
test("a nested theme's fold time reaches its shorthand and follows the nearest switch", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const { css } = buildThemeCss({ overrides: { dark: { "open-fold-time": "900ms" } } });
  await page.setContent(
    `<style>${foundation}</style><style>${css}</style><div id="outer" data-motion="full"><div data-motion="reduced"><div id="again" data-motion="full"><div id="in" data-theme="dark"></div></div><div id="still" data-theme="dark"></div></div></div>`,
  );
  const shorthand = (id: string) =>
    page
      .locator(id)
      .evaluate(
        (element) =>
          getComputedStyle(element).getPropertyValue("--merino-open-fold").trim().split(/\s+/)[0],
      );
  expect([await shorthand("#in"), await shorthand("#still")]).toEqual(["900ms", "120ms"]);
});

// Intent (request): a theme made again and imported over a foundation installed earlier, as the token
// guide describes, keeps its overrides of the values that were already there.
test("a theme's override holds over a foundation installed without the motion switches", async ({
  page,
}) => {
  const earlier = foundation.replace(/^\s*--merino-on-(full|reduced)-motion:.*$/gm, "");
  const { css } = buildThemeCss({ overrides: { light: { "dur-base": "200ms" } } });
  const base = async (motion: string) => {
    await page.setContent(
      `<html data-motion="${motion}"><style>${earlier}</style><style>${css}</style></html>`,
    );
    return page
      .locator("html")
      .evaluate((root) => getComputedStyle(root).getPropertyValue("--merino-dur-base").trim());
  };
  expect([await base("full"), await base("reduced")]).toEqual(["200ms", "120ms"]);
});

// The approved plan, less motion: nothing holds a height back, also not a wait a theme sets.
test("a theme's fold wait holds only with full motion", async ({ page }) => {
  const { css } = buildThemeCss({ overrides: { light: { "fold-wait": "200ms" } } });
  const wait = async (motion: string) => {
    await page.setContent(
      `<html data-motion="${motion}"><style>${foundation}</style><style>${css}</style></html>`,
    );
    return page
      .locator("html")
      .evaluate((root) => getComputedStyle(root).getPropertyValue("--merino-fold-wait").trim());
  };
  expect([await wait("full"), await wait("reduced")]).toEqual(["200ms", "0ms"]);
});

// Intent (request): a part that asks for full motion keeps the chosen feel's opening times, whether it
// names the feel itself, is under one that does or gets it from a theme file, inside a part that asks for
// less motion too.
test("a full-motion part opens on the chosen feel", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const times = (id: string) =>
    page.locator(id).evaluate((element) =>
      ["open", "close"].map((way) => {
        const value = getComputedStyle(element)
          .getPropertyValue(`--merino-${way}-fold-time`)
          .trim();
        return Math.round(parseFloat(value) * (value.endsWith("ms") ? 1 : 1000));
      }),
    );
  await page.setContent(
    `<style>${foundation}</style><div data-motion="reduced"><div id="own" data-motion="full" data-motion-feel="crisp"></div><div id="still" data-motion-feel="crisp"><div id="under" data-motion="full"></div></div></div><div data-motion-feel="crisp"><div id="plain" data-motion="full"></div></div>`,
  );
  expect([await times("#own"), await times("#under"), await times("#plain")]).toEqual([
    [234, 156],
    [234, 156],
    [234, 156],
  ]);
  expect(await times("#still")).toEqual([120, 0]);
  const closingCurve = (id: string) =>
    page
      .locator(id)
      .evaluate((element) =>
        getComputedStyle(element).getPropertyValue("--merino-close-fold-ease").trim(),
      );
  expect([await closingCurve("#own"), await closingCurve("#under")]).toEqual([
    "cubic-bezier(0.2, 0, 0, 1)",
    "cubic-bezier(0.2, 0, 0, 1)",
  ]);

  const { css } = buildThemeCss({ motionFeel: "crisp" });
  await page.setContent(
    `<style>${foundation}</style><style>${css}</style><div data-motion="reduced"><div id="themed" data-motion="full"></div></div>`,
  );
  expect(await times("#themed")).toEqual([234, 156]);
  expect(await closingCurve("#themed")).toEqual("cubic-bezier(0.2, 0, 0, 1)");
});
