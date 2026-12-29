import { expect, test } from "@playwright/test";
import { controlHeights, fills44, openItem } from "./helpers";

// Intent: a Combobox, a Number field, a Select and a Text field of the same size stand exactly as tall, so
// they line up in one form. It guards against a border drawn outside the height token, which made the
// Combobox 2 px taller, and against a frame without the touch minimum, which left a small Number field at
// 28 px under a finger. Heights need layout, so this runs in Chromium; each demo renders sm, md and lg.
const fields = [
  { id: "text-field", control: '[data-slot="field"]' },
  { id: "select", control: '[data-slot="select-trigger"]' },
  { id: "combobox", control: '[data-slot="combobox-control"]' },
  { id: "number-field", control: '[data-slot="number-field-group"]' },
];
const densities = ["compact", "standard", "comfortable"] as const;

for (const pointer of ["fine", "coarse"] as const) {
  test.describe(`${pointer} pointer`, () => {
    // Chromium matches (pointer: coarse) once touch is on, which raises controls to the 44 px hit size.
    test.use({ hasTouch: pointer === "coarse" });

    for (const density of densities) {
      test(`text field, select, combobox and number field share each size's height at ${density} density`, async ({
        page,
      }) => {
        const measured: Record<string, number> = {};
        const expected: Record<string, number> = {};
        for (const field of fields) {
          await openItem(page, field.id, { density });
          const read = await controlHeights(page, field.id, field.control);
          for (const row of read) {
            expect(row.density, "the playground applied the density").toBe(density);
            expect(row.coarse, "the pointer emulation took effect").toBe(pointer === "coarse");
            measured[`${field.id} ${row.size}`] = row.height;
            expected[`${field.id} ${row.size}`] = row.expected;
          }
        }
        expect(measured).toEqual(expected);
      });
    }
  });
}

// Intent: a finger anywhere in the 44 px of a Number field's minus or plus button presses that button, at
// every size.
test.describe("with a finger", () => {
  test.use({ hasTouch: true });

  for (const density of densities) {
    test(`the buttons of a Number field are 44 px targets at ${density} density`, async ({
      page,
    }) => {
      await openItem(page, "number-field", { example: "sizes", density });
      const filled = await fills44(page, '[data-slot="number-field-group"] button');
      expect(filled).toEqual([true, true, true, true, true, true]);
    });
  }
});
