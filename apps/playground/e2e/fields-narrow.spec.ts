import { expect, test } from "@playwright/test";
import { openItem, readOffScreen, viewsOf } from "./helpers";

// Intent: a field with a control beside its text is as narrow as its column. A browser gives a text input
// a width of about 20 characters, which must not widen the column and push the control past its end. Only
// a browser lays this out.

test.use({ hasTouch: true });

for (const { id, controls } of [
  { id: "number-field", controls: "number-field-increment" },
  { id: "date-picker", controls: "date-picker-trigger" },
  { id: "time-field", controls: "time-field-trigger" },
  { id: "combobox", controls: "combobox-trigger" },
]) {
  test(`${id} keeps to a column of 180 px, its button included`, async ({ page }) => {
    await openItem(page, id);
    const read = await page
      .locator(`[data-slot="${id}"]`)
      .first()
      .evaluate((field, controls) => {
        const column = document.createElement("div");
        column.style.cssText = "display: grid; width: 180px";
        field.before(column);
        column.append(field);
        const edge = column.getBoundingClientRect().right;
        const past = (element: Element) =>
          Math.max(0, Math.round(element.getBoundingClientRect().right - edge));
        return {
          field: past(field),
          button: past(field.querySelector(`[data-slot="${controls}"]`)!),
        };
      }, controls);
    expect(read).toEqual({ field: 0, button: 0 });
  });
}

test("at 320 px both buttons of every Number field stand on the screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const example of viewsOf("number-field")) {
    await openItem(page, "number-field", { example });
    expect(
      await readOffScreen(page, '[data-slot="number-field"] button'),
      example ?? "demo",
    ).toEqual({ pageOverflow: 0, offScreen: [] });
  }
});
