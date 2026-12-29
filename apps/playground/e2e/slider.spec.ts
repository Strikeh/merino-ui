import { expect, test, type Page } from "@playwright/test";
import { dragFinger, dragFingerWhileGliding, openItem, standsAt } from "./helpers";

const thumbBox = async (page: Page, name: string) =>
  (await page
    .locator('[data-slot="slider-thumb"]')
    .filter({ has: page.getByRole("slider", { name }) })
    .boundingBox())!;

// Intent: someone who explores the screen by touch or pointer with a screen reader finds the slider
// wherever a press takes its thumb, not an unnamed box around it, and not beyond that. This needs a real
// hit test, which jsdom lacks.
for (const { pointer, beyond } of [
  { pointer: "fine", beyond: 0 },
  { pointer: "coarse", beyond: 12 },
])
  test.describe(`with a ${pointer} pointer`, () => {
    // Chromium matches (pointer: coarse) once touch is on.
    test.use({ hasTouch: pointer === "coarse" });

    test("slider is what stands wherever a press takes one of its thumbs", async ({ page }) => {
      await openItem(page, "slider");
      for (const name of [
        "Volume",
        "Minimum price",
        "Maximum price",
        "Small slider",
        "Large slider",
        "Locked",
        "Vertical slider",
      ]) {
        const slider = page.getByRole("slider", { name });
        const thumb = await thumbBox(page, name);
        const reach = thumb.width / 2 + beyond;
        const at = (x: number, y: number) =>
          standsAt(slider, thumb.x + thumb.width / 2 + x, thumb.y + thumb.height / 2 + y);
        expect(await at(0, 0), `${name}, its middle`).toBe(true);
        for (const [x, y] of [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
          [1, 1],
        ] as const) {
          const inside = reach - 1;
          const outside = reach + 1.5;
          expect(await at(x * inside, y * inside), `${name}, inside ${x} ${y}`).toBe(true);
          expect(await at(x * outside, y * outside), `${name}, outside ${x} ${y}`).toBe(false);
        }
      }
    });
  });

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true });

  // Intent: the input takes the presses in the thumb's touch area, and the browser's own range input would
  // answer one by jumping to a value of its own. A press keeps the value, and a drag goes on from where
  // the thumb was.
  test("slider keeps its value under a press on the thumb and drags on from there", async ({
    page,
  }) => {
    await openItem(page, "slider");
    const slider = page.getByRole("slider", { name: "Volume" });
    const track = (await page.locator('[data-slot="slider-track"]').first().boundingBox())!;
    /** The touch area goes on for two thirds of the thumb's size on each side of it. */
    const spot = async (across: number, down = 0.5): Promise<[x: number, y: number]> => {
      const thumb = await thumbBox(page, "Volume");
      return [thumb.x + thumb.width * across, thumb.y + thumb.height * down];
    };
    const by = async (share: number, tracks: number) => {
      const from = await spot(share);
      return [from, [from[0] + track.width * tracks, from[1]]] as const;
    };

    for (const [across, down] of [
      [-0.6, 0.5],
      [0.1, 0.5],
      [0.5, 0.5],
      [0.9, 0.5],
      [1.6, 0.5],
      [0.5, -0.6],
      [0.5, 1.6],
    ] as const) {
      await slider.blur();
      await page.touchscreen.tap(...(await spot(across, down)));
      const tap = `a tap at ${across} across and ${down} down the thumb`;
      await expect(slider, tap).toBeFocused();
      await expect(slider, tap).toHaveAttribute("aria-valuenow", "40");
    }

    const [touched, lifted] = await by(1.6, 0.25);
    await dragFinger(page, touched, [...lifted]);
    await expect(slider, "a finger's drag").toHaveAttribute("aria-valuenow", "65");

    const [pressed, released] = await by(-0.6, -0.5);
    await page.mouse.move(...pressed);
    await page.mouse.down();
    await expect(slider, "a mouse press").toHaveAttribute("aria-valuenow", "65");
    await page.mouse.move(...([...released] as [number, number]), { steps: 6 });
    await page.mouse.up();
    await expect(slider, "a mouse drag").toHaveAttribute("aria-valuenow", "15");
  });

  // Intent: a finger that stops a gliding page lands on whatever is there. A thumb under it keeps its value,
  // and a drag from there moves it as on a page at rest.
  for (const { name, value, drag, dragged } of [
    { name: "Volume", value: "40", drag: [0.25, 0], dragged: "65" },
    { name: "Minimum price", value: "20", drag: [0.25, 0], dragged: "45" },
    { name: "Maximum price", value: "70", drag: [-0.25, 0], dragged: "45" },
    { name: "Vertical slider", value: "60", drag: [0, -0.25], dragged: "85" },
  ] as const)
    test(`"${name}" keeps its value under a finger that stops a gliding page`, async ({ page }) => {
      const open = async () => {
        await openItem(page, "slider");
        const slider = page.getByRole("slider", { name });
        const track = (await page
          .locator('[data-slot="slider-track"]')
          .filter({ has: slider })
          .boundingBox())!;
        const { x, y, width, height } = await thumbBox(page, name);
        const from: [x: number, y: number] = [x + width / 2, y + height / 2];
        const to: [x: number, y: number] = [
          from[0] + track.width * drag[0],
          from[1] + track.height * drag[1],
        ];
        return { slider, from, to };
      };

      const touched = await open();
      await dragFingerWhileGliding(page, touched.from);
      await expect(touched.slider).toBeFocused();
      await expect(touched.slider).toHaveAttribute("aria-valuenow", value);
      await expect(touched.slider, "the value a form sends").toHaveValue(value);

      const { slider, from, to } = await open();
      await dragFingerWhileGliding(page, from, to);
      await expect(slider, "a drag").toHaveAttribute("aria-valuenow", dragged);
      await expect(slider, "a drag, the value a form sends").toHaveValue(dragged);
    });

  // Intent: Chromium moves a finger that lands near a control onto it. Beside the thumb's touch area a
  // finger still scrolls the page or picks a value on the track, and never takes the thumb.
  test("slider leaves a finger beside its thumb's touch area alone", async ({ page }) => {
    await openItem(page, "slider");
    await page.evaluate(() => (document.body.style.minHeight = "3000px"));
    const slider = page.getByRole("slider", { name: "Volume" });
    const thumb = await thumbBox(page, "Volume");
    const middle = [thumb.x + thumb.width / 2, thumb.y + thumb.height / 2] as const;

    for (const side of [-1, 1]) {
      const y = middle[1] + side * 26;
      await dragFinger(page, [middle[0], y], [middle[0] + 100, y]);
      await expect(slider, `a drag from side ${side}`).toHaveAttribute("aria-valuenow", "40");
    }

    await page.touchscreen.tap(middle[0] + 25, middle[1]);
    await expect(slider, "a tap on the track").toHaveAttribute("aria-valuenow", "46");

    const below = [middle[0] + 25, middle[1] + 26] as const;
    await dragFinger(page, [...below], [below[0], below[1] - 80]);
    await expect.poll(() => page.evaluate(() => window.scrollY), "a swipe").toBeGreaterThan(0);
  });

  const [lowest, highest] = ["Minimum price", "Maximum price"] as const;

  // Intent: narrowing a range brings its thumbs close together. A finger on the middle of either still takes
  // that one, whichever moved last, and a screen reader names the same one there.
  for (const dir of ["ltr", "rtl"])
    test(`slider gives a finger the nearer of two close thumbs, ${dir}`, async ({ page }) => {
      await openItem(page, "slider");
      await page.evaluate((dir) => (document.documentElement.dir = dir), dir);
      const thumb = (name: string) => page.getByRole("slider", { name });
      const beside = async (name: string, px = 0) => {
        const { x, y, width } = await thumbBox(page, name);
        return [x + width / 2 + (dir === "ltr" ? px : -px), y + width / 2] as const;
      };

      // 27, 9 and 4 px apart.
      for (const [steps, value] of [
        [44, "26"],
        [4, "22"],
        [1, "21"],
      ] as const) {
        await thumb(highest).focus();
        for (let step = 0; step < steps; step++) await page.keyboard.press("ArrowDown");
        for (const name of [lowest, highest, lowest]) {
          const at = `${name} with the thumbs at 20 and ${value}`;
          expect(await standsAt(thumb(name), ...(await beside(name))), at).toBe(true);
          await page.touchscreen.tap(...(await beside(name)));
          await expect(thumb(name), at).toBeFocused();
        }
        await expect(thumb(lowest)).toHaveAttribute("aria-valuenow", "20");
        await expect(thumb(highest)).toHaveAttribute("aria-valuenow", value);
      }

      // The sides away from each other keep their whole reach.
      expect(await standsAt(thumb(lowest), ...(await beside(lowest, -20)))).toBe(true);
      expect(await standsAt(thumb(highest), ...(await beside(highest, 20)))).toBe(true);
    });

  // Intent: two thumbs on one value come apart again. Each is taken from its own side, except at an end of
  // the track, where only one of the two can leave and is taken from both sides.
  for (const { value, keys, pulls } of [
    {
      value: "70",
      keys: [[lowest, "End"]],
      pulls: [
        { side: -12, by: -90, values: ["50", "70"] },
        { side: 12, by: 90, values: ["70", "90"] },
      ],
    },
    {
      value: "0",
      keys: [
        [lowest, "Home"],
        [highest, "Home"],
      ],
      pulls: [
        { side: -12, by: 90, values: ["0", "20"] },
        { side: 12, by: 90, values: ["0", "20"] },
      ],
    },
    {
      value: "100",
      keys: [
        [highest, "End"],
        [lowest, "End"],
      ],
      pulls: [
        { side: -12, by: -90, values: ["80", "100"] },
        { side: 12, by: -90, values: ["80", "100"] },
      ],
    },
  ] as const)
    test(`slider lets a finger pull two thumbs at ${value} apart`, async ({ page }) => {
      for (const { side, by, values } of pulls) {
        await openItem(page, "slider");
        for (const [name, key] of keys) await page.getByRole("slider", { name }).press(key);
        const thumbs = [lowest, highest].map((name) => page.getByRole("slider", { name }));
        for (const thumb of thumbs) await expect(thumb).toHaveAttribute("aria-valuenow", value);

        const { x, y, width } = await thumbBox(page, highest);
        const from = [x + width / 2 + side, y + width / 2] as const;
        await dragFinger(page, [...from], [from[0] + by, from[1]]);
        for (const [index, thumb] of thumbs.entries())
          await expect(thumb, `from ${side} px beside them`).toHaveAttribute(
            "aria-valuenow",
            values[index]!,
          );
      }
    });
});

test.describe("on a phone", () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 640 } });

  // Intent: a page that is wider than the screen slides sideways under a finger. At either end of the track
  // the thumb's touch area reaches past a phone page's margin, and the page still fits the screen.
  for (const dir of ["ltr", "rtl"])
    test(`slider at either end of its track leaves a ${dir} page as wide as the screen`, async ({
      page,
    }) => {
      await openItem(page, "slider");
      await page.evaluate((dir) => (document.documentElement.dir = dir), dir);
      for (const [name, key, value] of [
        ["Volume", "End", "100"],
        ["Volume", "Home", "0"],
        ["Maximum price", "End", "100"],
        ["Minimum price", "Home", "0"],
        ["Large slider", "End", "100"],
        ["Large slider", "Home", "0"],
      ] as const) {
        const slider = page.getByRole("slider", { name });
        await slider.press(key);
        await expect(slider).toHaveAttribute("aria-valuenow", value);
        const width = await page.evaluate(() => document.scrollingElement!.scrollWidth);
        expect(width, `the page with ${name} at ${value}`).toBe(360);
      }
    });

  // Intent: the page fits because it leaves the touch area out of its width, not because the area is cut off:
  // a finger that lands between the thumb and the screen's edge still takes the thumb.
  test("slider at its maximum answers a tap beside the end of its track", async ({ page }) => {
    await openItem(page, "slider");
    const slider = page.getByRole("slider", { name: "Volume" });
    await slider.press("End");
    await slider.blur();
    const thumb = await thumbBox(page, "Volume");
    await page.touchscreen.tap(thumb.x + thumb.width + 5, thumb.y + thumb.height / 2);
    await expect(slider).toBeFocused();
    await expect(slider).toHaveAttribute("aria-valuenow", "100");
  });
});
