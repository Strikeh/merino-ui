import { expect, test, type Page } from "@playwright/test";
import { openItem, settled, themes } from "./helpers";

/** Largest per-channel difference, 0 to 255, between the page left of a button and its left edge. */
async function edgeContrast(page: Page, selector: string): Promise<number> {
  const box = await page.locator(selector).boundingBox();
  if (!box) throw new Error(`${selector} has no box`);
  const x = Math.floor(box.x) - 4;
  const y = Math.round(box.y + box.height / 2);
  const png = await page.screenshot({ clip: { x, y, width: 8, height: 1 } });
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("no 2d context");
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, image.width, 1).data;
    const outside = [pixels[0] ?? 0, pixels[1] ?? 0, pixels[2] ?? 0];
    let most = 0;
    for (let column = 1; column < image.width; column++) {
      for (let channel = 0; channel < 3; channel++) {
        const value = pixels[column * 4 + channel] ?? 0;
        most = Math.max(most, Math.abs(value - (outside[channel] ?? 0)));
      }
    }
    return most;
  }, png.toString("base64"));
}

// Intent: a disabled primary Button keeps a visible edge on the dark page, as the disabled
// secondary does. Its fill is the page colour there, so without an edge it reads as stray text.
// The secondary's hairline, white at 10 % over the page, differs by about 24 levels; 12 is half.
test("a disabled primary Button keeps a visible edge on the dark page, like the secondary", async ({
  page,
}) => {
  await openItem(page, "button", { theme: "dark" });
  await settled(page);
  for (const variant of ["secondary", "primary"]) {
    const selector = `[data-slot="button"][data-variant="${variant}"][data-disabled]`;
    expect(await edgeContrast(page, selector), `${variant} edge`).toBeGreaterThanOrEqual(12);
  }
});

// Intent: a count on a link-look Button is a number with no line through or under it, while the label
// keeps its underline. Switching the underline off must therefore repaint the label's columns of the
// button and leave the count's alone. The columns span the button's full height, because the line
// under the separator in the demo's 1,204 sits at the pill's edge, or below it in a lower pill.
for (const theme of themes) {
  for (const state of ["at rest", "hovered"]) {
    test(`a link-look Button underlines its label but not its count, ${theme}, ${state}`, async ({
      page,
    }) => {
      await openItem(page, "button", { theme });
      const button = page
        .locator('[data-slot="button"][data-variant="link"]')
        .filter({ hasText: "All comments" });
      if (state === "hovered") await button.hover();
      await settled(page);
      const box = (await button.boundingBox())!;
      const count = (await button.locator('[data-slot="button-count"]').boundingBox())!;
      const shoot = async () => ({
        label: await page.screenshot({ clip: { ...box, width: count.x - box.x } }),
        count: await page.screenshot({ clip: { ...box, x: count.x, width: count.width } }),
      });
      const underlined = await shoot();
      await button.evaluate((element) => {
        element.style.textDecorationLine = "none";
      });
      const plain = await shoot();
      expect({
        labelUnderlined: !plain.label.equals(underlined.label),
        countUnderlined: !plain.count.equals(underlined.count),
      }).toEqual({ labelUnderlined: true, countUnderlined: false });
    });
  }
}
