import { expect, test } from "@playwright/test";
import { openItem } from "./helpers";

// Intent: a person on a phone reads the quantity in a table row. The buttons grow to 44 px each under a
// finger and with the density, which leaves the number little room. Only a browser lays this out.
for (const pointer of ["fine", "coarse"] as const) {
  test.describe(`${pointer} pointer`, () => {
    test.use({ hasTouch: pointer === "coarse", viewport: { width: 320, height: 800 } });

    for (const density of ["compact", "standard", "comfortable"])
      test(`the highest quantity in a table row shows whole at ${density} density`, async ({
        page,
      }) => {
        await openItem(page, "number-field", { example: "in-a-table", density });
        const quantity = page.getByRole("textbox", { name: "Quantity of Mug" });
        await quantity.fill("99");
        const { needs, has } = await quantity.evaluate((input) => ({
          needs: input.scrollWidth,
          has: input.clientWidth,
        }));
        expect(needs).toBeLessThanOrEqual(has);
      });
  });
}
