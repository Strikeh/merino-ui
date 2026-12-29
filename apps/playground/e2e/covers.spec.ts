import { expect, test } from "@playwright/test";
import { itemIds, motionIds, settled } from "./helpers";

// Intent: the ask that the overview's pictures look finished, with "no scrollbars visible inside any
// thumbnail", and that a picture shows its scene whole. The stills are cut from these canvases.

// Playwright hides native scrollbars, so with its default a scene that scrolls would look clean here
// and still squeeze its content. Without that flag Chromium draws them, as a desktop does.
test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

for (const id of [...itemIds, ...motionIds]) {
  test(`${id}'s cover draws no scrollbar and stays on its canvas`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`/?item=${id}&cover=1&theme=light`);
    const canvas = page.getByTestId("cover-canvas");
    await expect(canvas).toBeVisible();
    await settled(page);
    const found = await canvas.evaluate((main) => {
      const name = (el: Element) => el.getAttribute("data-slot") ?? el.tagName.toLowerCase();
      const drawn = (el: Element) =>
        el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      const scrollbars: string[] = [];
      for (const el of document.querySelectorAll<HTMLElement>("body, body *")) {
        const style = getComputedStyle(el);
        const px = (value: string) => parseFloat(value) || 0;
        const across =
          el.offsetWidth - el.clientWidth - px(style.borderLeftWidth) - px(style.borderRightWidth);
        const down =
          el.offsetHeight -
          el.clientHeight -
          px(style.borderTopWidth) -
          px(style.borderBottomWidth);
        const scrolls = /auto|scroll/.test(`${style.overflowX} ${style.overflowY}`);
        if (scrolls && (across > 1 || down > 1)) scrollbars.push(`${name(el)}'s own`);
        if (/-scrollbar$/.test(name(el)) && drawn(el)) scrollbars.push(name(el));
      }
      const page = document.documentElement;
      if (page.clientWidth < innerWidth || page.clientHeight < innerHeight)
        scrollbars.push("the page's");

      const edge = main.getBoundingClientRect();
      const root = document.getElementById("root");
      // Popups mount beside the app's root, over the canvas; the still cuts off what lies past it.
      // Found by what they paint, since not every item calls its panel a popup.
      const painted = [...document.body.children]
        .filter((el) => el !== root)
        .flatMap((el) => [...el.querySelectorAll("*")])
        .filter((el) => {
          const { backgroundColor, boxShadow } = getComputedStyle(el);
          return drawn(el) && (backgroundColor !== "rgba(0, 0, 0, 0)" || boxShadow !== "none");
        });
      const cut = painted
        .filter((el) => {
          const box = el.getBoundingClientRect();
          return (
            box.left < edge.left ||
            box.right > edge.right ||
            box.top < edge.top ||
            box.bottom > edge.bottom
          );
        })
        .map(name);
      if (main.scrollWidth > main.clientWidth || main.scrollHeight > main.clientHeight)
        cut.push("the scene");
      return { scrollbars, cut };
    });
    expect(found).toEqual({ scrollbars: [], cut: [] });
  });
}
