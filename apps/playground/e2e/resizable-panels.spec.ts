import { expect, test } from "@playwright/test";
import { dragFinger, dragFingerWhileGliding, openItem, standsAt } from "./helpers";

// Intent: someone who explores the screen by touch or pointer with a screen reader finds a handle's slider
// wherever a press would take the handle, and the panels right beside it. The slider's input takes the
// presses there too: a press keeps the sizes, a drag goes on from where the handle was, and one that starts
// on a panel stays there. This needs a real hit test, which jsdom lacks.
const handles = [
  { name: "Resize Folders and Messages", upright: true, value: "25", by: 77, dragged: "35" },
  { name: "Resize Messages and Preview", upright: true, value: "70", by: -77, dragged: "60" },
  { name: "Resize Editor and Console", upright: false, value: "40", by: 22, dragged: "30" },
];

for (const { pointer, reach } of [
  { pointer: "fine", reach: 6 },
  { pointer: "coarse", reach: 14 },
])
  test.describe(`with a ${pointer} pointer`, () => {
    // Chromium matches (pointer: coarse) once touch is on.
    test.use({ hasTouch: pointer === "coarse" });

    for (const { name, upright, value, by, dragged } of handles)
      test(`"${name}" is what stands at its handle, and keeps its presses and drags`, async ({
        page,
      }) => {
        await openItem(page, "resizable-panels", { motion: "reduced" });
        const slider = page.getByRole("slider", { name });
        const box = (await page
          .locator('[data-slot="resizable-handle-thumb"]')
          .filter({ has: slider })
          .boundingBox())!;
        const at = (across: number, along: number): [x: number, y: number] =>
          upright
            ? [box.x + box.width / 2 + across, box.y + box.height * along]
            : [box.x + box.width * along, box.y + box.height / 2 + across];

        for (const side of [-1, 1]) {
          expect(await standsAt(slider, ...at(side * (reach + 1), 0.5)), "beside it").toBe(false);
          for (const along of [0.1, 0.5, 0.9]) {
            const spot = at(side * (reach - 1), along);
            expect(await standsAt(slider, ...spot), `${along} along, side ${side}`).toBe(true);
            await (pointer === "coarse"
              ? page.touchscreen.tap(...spot)
              : page.mouse.click(...spot));
            await expect(slider).toHaveAttribute("aria-valuenow", value);
            await expect(slider).toBeFocused();
          }
        }

        const drag = async (across: number) => {
          const from = at(across, 0.5);
          const to: [x: number, y: number] = upright
            ? [from[0] + by, from[1]]
            : [from[0], from[1] + by];
          if (pointer === "coarse") return dragFinger(page, from, to);
          await page.mouse.move(...from);
          await page.mouse.down();
          await page.mouse.move(...to, { steps: 6 });
          await page.mouse.up();
        };
        for (const side of [-1, 1]) {
          await drag(side * (reach + 4));
          await expect(slider, `a drag from the panel, side ${side}`).toHaveAttribute(
            "aria-valuenow",
            value,
          );
        }
        await drag(reach - 1);
        await expect(slider).toHaveAttribute("aria-valuenow", dragged);
      });
  });

// Intent: a finger that stops a gliding page lands on whatever is there. A handle under it keeps the sizes,
// and a drag from there moves it as on a page at rest.
test.describe("on a touch screen", () => {
  test.use({ hasTouch: true });

  for (const { name, upright, value, by, dragged } of handles)
    test(`"${name}" keeps the sizes under a finger that stops a gliding page`, async ({ page }) => {
      const slider = page.getByRole("slider", { name });
      const open = async (): Promise<[x: number, y: number]> => {
        await openItem(page, "resizable-panels", { motion: "reduced" });
        const { x, y, width, height } = (await slider.boundingBox())!;
        return [x + width / 2, y + height / 2];
      };

      await dragFingerWhileGliding(page, await open());
      await expect(slider).toBeFocused();
      await expect(slider).toHaveAttribute("aria-valuenow", value);

      const [x, y] = await open();
      await dragFingerWhileGliding(page, [x, y], upright ? [x + by, y] : [x, y + by]);
      await expect(slider, "a drag").toHaveAttribute("aria-valuenow", dragged);
    });
});
