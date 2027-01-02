import { expect, test, type Page } from "@playwright/test";
import { openItem, settled } from "./helpers";
import { moments, openRightToLeft } from "./right-to-left";

// Intent (the approved plan): no corner of the frame is ever empty; pressing both eyes levels, centres and
// sizes the photo; a drag moves it one to one; cropPhoto() gives a 512 px file of the upright photo, also
// from a 12 megapixel camera file with an orientation mark, and keeps see-through parts; the wheel leaves
// a page scrolling until the photo was pressed, and zooms at once in a dialog; two fingers zoom and never
// tilt. jsdom lays nothing out, decodes no picture and has no canvas, so these run in Chromium.

const STAGE = '[data-slot="photo-cropper-stage"]';
const PHOTO = '[data-slot="photo-cropper-photo"]';
const FRAME = '[data-slot="photo-cropper-frame"]';
const RULER = '[data-slot="photo-cropper-ruler"]';

async function open(page: Page, options: Parameters<typeof openItem>[2] = {}) {
  await openItem(page, "photo-cropper", options);
  await expect(page.locator(PHOTO).first()).toBeVisible();
  await settled(page);
}

/** Where the frame's corners lie on the upright photo, in its own pixels, and the photo's size. */
const cornersOnPhoto = (page: Page) =>
  page.evaluate(
    ([photo, frame]) => {
      const image = document.querySelector<HTMLImageElement>(photo!)!;
      const box = document.querySelector<HTMLElement>(frame!)!;
      const back = new DOMMatrix(getComputedStyle(image).transform).inverse();
      const { left, top, width, height } = box.style;
      const [x, y, w, h] = [left, top, width, height].map<number>(parseFloat);
      const at = [
        [x!, y!],
        [x! + w!, y!],
        [x!, y! + h!],
        [x! + w!, y! + h!],
      ].map(([px, py]) => back.transformPoint(new DOMPoint(px, py)));
      return {
        left: Math.min(...at.map((point) => point.x)),
        top: Math.min(...at.map((point) => point.y)),
        right: image.naturalWidth - Math.max(...at.map((point) => point.x)),
        bottom: image.naturalHeight - Math.max(...at.map((point) => point.y)),
      };
    },
    [PHOTO, FRAME],
  );
const emptiness = async (page: Page) => {
  const { left, top, right, bottom } = await cornersOnPhoto(page);
  return Math.min(left, top, right, bottom);
};

/** Where a pixel of the photo stands on the window. */
const onWindow = (page: Page, x: number, y: number) =>
  page.evaluate(
    ([photo, stage, x, y]) => {
      const image = document.querySelector<HTMLImageElement>(photo as string)!;
      const box = document.querySelector<HTMLElement>(stage as string)!.getBoundingClientRect();
      const at = new DOMMatrix(getComputedStyle(image).transform).transformPoint(
        new DOMPoint(x, y),
      );
      return { x: box.left + at.x, y: box.top + at.y };
    },
    [PHOTO, STAGE, x, y] as const,
  );

const width = async (page: Page) => (await page.locator(PHOTO).first().boundingBox())!.width;

/** Waits until the photo has stood still for some frames: the glides are drawn by script, not by CSS. */
const atRest = (page: Page) =>
  page.waitForFunction((photo) => {
    const at = document.querySelector<HTMLElement>(photo)!.style.transform;
    const seen = window as unknown as { last?: string; frames?: number };
    seen.frames = seen.last === at ? seen.frames! + 1 : 0;
    seen.last = at;
    return seen.frames > 5;
  }, PHOTO);

/** Keeps what cropPhoto() hands to the canvas: the size it draws and the file it gets. */
const watchFiles = (page: Page) =>
  page.addInitScript(() => {
    // Unbound on purpose: it is only ever called on the canvas being saved.
    const toBlob: HTMLCanvasElement["toBlob"] = Reflect.get(HTMLCanvasElement.prototype, "toBlob");
    HTMLCanvasElement.prototype.toBlob = function (done, type, quality) {
      const { width, height } = this;
      toBlob.call(
        this,
        (blob) => {
          Object.assign(window, { saved: { width, height, blob } });
          done(blob);
        },
        type,
        quality,
      );
    };
  });

/** The saved file's type and size, and its colour a quarter in from each corner. */
const savedFile = (page: Page) =>
  page.evaluate(async () => {
    const { saved } = window as unknown as {
      saved: { width: number; height: number; blob: Blob };
    };
    const picture = await createImageBitmap(saved.blob);
    const canvas = new OffscreenCanvas(picture.width, picture.height);
    const context = canvas.getContext("2d")!;
    context.drawImage(picture, 0, 0);
    const at = (x: number, y: number) => {
      const [r, g, b, a] = context.getImageData(x * picture.width, y * picture.height, 1, 1).data;
      if (a! < 8) return "see-through";
      return `${r! > 128 ? 1 : 0}${g! > 128 ? 1 : 0}${b! > 128 ? 1 : 0}`;
    };
    return {
      type: saved.blob.type,
      drawn: [saved.width, saved.height],
      read: [picture.width, picture.height],
      corners: [at(0.25, 0.25), at(0.75, 0.25), at(0.25, 0.75), at(0.75, 0.75)],
    };
  });

/** A picture of four flat quarters, or with a see-through half, made by the browser's own encoder. */
const picture = async (page: Page, type: "image/jpeg" | "image/png", w: number, h: number) =>
  Buffer.from(
    await page.evaluate(
      ([type, w, h]) => {
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const context = canvas.getContext("2d")!;
        const quarters = ["#f00", "#0f0", "#00f", "#ff0"];
        quarters.forEach((colour, index) => {
          if (type === "image/png" && index % 2) return;
          context.fillStyle = colour;
          context.fillRect(
            (index % 2) * (canvas.width / 2),
            Math.floor(index / 2) * (canvas.height / 2),
            canvas.width / 2,
            canvas.height / 2,
          );
        });
        return canvas.toDataURL(type, 0.95).split(",")[1]!;
      },
      [type, w, h] as const,
    ),
    "base64",
  );

/** A camera's way of holding a portrait: stored on its side, with Exif orientation 6 in front. */
const heldUpright = (jpeg: Buffer) =>
  Buffer.concat([
    jpeg.subarray(0, 2),
    Buffer.from(
      "ffe1002245786966" + "00004d4d002a00000008" + "0001011200030000000100060000",
      "hex",
    ),
    Buffer.from("00000000", "hex"),
    jpeg.subarray(2),
  ]);

test.describe("with a mouse", () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test("moves the photo one to one and never leaves a corner empty", async ({ page }) => {
    await open(page);
    const before = await onWindow(page, 836, 470);
    const stage = (await page.locator(STAGE).boundingBox())!;
    const [x, y] = [stage.x + stage.width / 2, stage.y + stage.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 37, y, { steps: 5 });
    expect((await onWindow(page, 836, 470)).x - before.x).toBeCloseTo(37, 0);
    // Far past the edge, and let go: it settles with the frame full again.
    // As far as the window goes, which is well past the edge of the photo.
    await page.mouse.move(1270, 890, { steps: 5 });
    await page.mouse.up();
    await expect.poll(() => emptiness(page)).toBeGreaterThan(-0.5);
    expect((await cornersOnPhoto(page)).left).toBeCloseTo(0, 0);

    for (const key of ["End", "Home"]) {
      await page.locator(`${RULER} input`).focus();
      await page.keyboard.press(key);
      await expect.poll(() => emptiness(page)).toBeGreaterThan(-0.5);
    }
    await page.getByRole("button", { name: "Turn a quarter right" }).click();
    await expect.poll(() => emptiness(page)).toBeGreaterThan(-0.5);
  });

  test("levels, centres and sizes the photo from a press on each eye", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: "Line up the eyes" }).click();
    const eyes = [
      [1262, 304],
      [1390, 334],
    ] as const;
    // The photo glides out to show all of itself first.
    await expect.poll(async () => (await onWindow(page, 0, 0)).x).toBeGreaterThan(0);
    await atRest(page);
    for (const [x, y] of eyes) {
      const at = await onWindow(page, x, y);
      await page.mouse.click(at.x, at.y);
    }
    await expect(page.getByRole("button", { name: "Undo all" })).toBeVisible();
    await expect
      .poll(async () => {
        const [a, b] = [await onWindow(page, 1262, 304), await onWindow(page, 1390, 334)];
        return Math.abs(a.y - b.y);
      })
      .toBeLessThan(0.5);
    const [a, b] = [await onWindow(page, 1262, 304), await onWindow(page, 1390, 334)];
    const frame = (await page.locator(FRAME).boundingBox())!;
    // A fifth of the frame; so near the top edge it may zoom in up to 30% rather than leave the middle.
    expect((b.x - a.x) / frame.width).toBeGreaterThan(0.199);
    expect((b.x - a.x) / frame.width).toBeLessThan(0.26);
    // Within 3 px: WebKit reports a press in whole pixels of the photo shown small.
    expect(Math.abs((a.x + b.x) / 2 - frame.x - frame.width / 2)).toBeLessThan(3);
    // The eyes rest a little above the middle of the frame.
    expect(Math.abs(a.y - frame.y - frame.height * 0.45)).toBeLessThan(3);
    await expect.poll(() => emptiness(page)).toBeGreaterThan(-0.5);
  });

  test("lets the page scroll over it until the photo was pressed", async ({ page }) => {
    await open(page);
    const at = await width(page);
    await page.locator(STAGE).hover();
    // Heard last, on the window, so it tells what the cropper did with the wheel.
    await page.evaluate(() =>
      window.addEventListener("wheel", (event) =>
        Object.assign(window, { kept: event.defaultPrevented }),
      ),
    );
    await page.mouse.wheel(0, -120);
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { kept?: boolean }).kept))
      .toBe(false);
    expect(await width(page)).toBeCloseTo(at, 1);
    await page.locator(STAGE).click({ position: { x: 20, y: 20 } });
    await page.mouse.wheel(0, -120);
    await expect.poll(() => width(page)).toBeGreaterThan(at * 1.2);
  });

  test("zooms at once in a dialog, and Escape first leaves the eyes, not the dialog", async ({
    page,
  }) => {
    await openItem(page, "photo-cropper", { example: "profile-photo" });
    await page.getByRole("button", { name: "Choose photo" }).click();
    await expect(page.locator(PHOTO)).toBeVisible();
    await settled(page);
    const at = await width(page);
    await page.locator(STAGE).hover();
    await page.mouse.wheel(0, -120);
    await expect.poll(() => width(page)).toBeGreaterThan(at * 1.2);

    const eyes = page.getByRole("button", { name: "Line up the eyes" });
    await eyes.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator('[data-slot="photo-cropper-cross"]')).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator('[data-slot="photo-cropper-cross"]')).toHaveCount(0);
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("saves an upright 512 px JPG of a 12 megapixel photo held by its orientation mark", async ({
    page,
  }) => {
    await watchFiles(page);
    await openItem(page, "photo-cropper", { example: "on-the-page" });
    // Stored 4032 by 3024: red, green over blue, yellow. Upright it is 3024 by 4032.
    const stored = await picture(page, "image/jpeg", 4032, 3024);
    await page.getByLabel("Your own photo").setInputFiles({
      name: "IMG_0412.jpg",
      mimeType: "image/jpeg",
      buffer: heldUpright(stored),
    });
    await expect
      .poll(() =>
        page
          .locator(PHOTO)
          .evaluate((image: HTMLImageElement) => [image.naturalWidth, image.naturalHeight]),
      )
      .toEqual([3024, 4032]);
    await page.getByRole("button", { name: "Make the file" }).click();
    await expect(page.getByRole("status").filter({ hasText: "IMG_0412.jpg" })).toBeVisible();
    expect(await savedFile(page)).toEqual({
      type: "image/jpeg",
      drawn: [512, 512],
      read: [512, 512],
      // Blue, red, yellow, green: the stored picture turned a quarter to the right.
      corners: ["001", "100", "110", "010"],
    });
  });

  test("keeps the see-through parts of a PNG", async ({ page }) => {
    await watchFiles(page);
    await openItem(page, "photo-cropper", { example: "on-the-page" });
    await page.getByLabel("Your own photo").setInputFiles({
      name: "mark.png",
      mimeType: "image/png",
      // Red on the upper left and blue on the lower left; the right half is see-through.
      buffer: await picture(page, "image/png", 900, 900),
    });
    await expect
      .poll(() => page.locator(PHOTO).evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBe(900);
    await page.getByRole("button", { name: "Make the file" }).click();
    await expect(page.getByRole("status").filter({ hasText: "mark.png" })).toBeVisible();
    expect(await savedFile(page)).toEqual({
      type: "image/png",
      drawn: [512, 512],
      read: [512, 512],
      corners: ["100", "see-through", "001", "see-through"],
    });
  });
});

test.describe("with fingers", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("two fingers zoom and move the photo, and never tilt it", async ({ page }) => {
    await open(page);
    const stage = (await page.locator(STAGE).boundingBox())!;
    const [x, y] = [stage.x + stage.width / 2, stage.y + stage.height / 2];
    const at = await width(page);
    const session = await page.context().newCDPSession(page);
    const touch = (type: string, points: [number, number][]) =>
      session.send("Input.dispatchTouchEvent", {
        type: type as "touchStart",
        touchPoints: points.map(([px, py], id) => ({ x: px, y: py, id })),
      });
    await touch("touchStart", [
      [x - 40, y],
      [x + 40, y],
    ]);
    // Apart, and turning about each other as a hand does.
    for (const step of [1, 2, 3, 4])
      await touch("touchMove", [
        [x - 40 - 10 * step, y - 8 * step],
        [x + 40 + 10 * step, y + 8 * step],
      ]);
    await touch("touchEnd", []);
    await expect.poll(() => width(page)).toBeGreaterThan(at * 1.7);
    const matrix = await page
      .locator(PHOTO)
      .evaluate((image) => new DOMMatrix(getComputedStyle(image).transform).b);
    expect(matrix).toBeCloseTo(0, 6);
    await expect.poll(() => emptiness(page)).toBeGreaterThan(-0.5);
  });
});

// Intent: the photo and its ruler keep their direction on a right-to-left page.
for (const moment of moments)
  test(`moves its ruler the same way on a page turned right to left ${moment}`, async ({
    page,
  }) => {
    await openRightToLeft(page, "photo-cropper", moment);
    await expect(page.locator(PHOTO)).toBeVisible();
    const ruler = page.locator(`${RULER} input`);
    await ruler.focus();
    await page.keyboard.press("ArrowRight");
    await expect(ruler).toHaveAttribute("aria-valuetext", "0.5 degrees to the right");
    const [minus, plus] = [
      (await page.getByRole("button", { name: "Zoom out" }).boundingBox())!,
      (await page.getByRole("button", { name: "Zoom in" }).boundingBox())!,
    ];
    expect(minus.x).toBeLessThan(plus.x);
  });

// Intent (review of the glass switch): the photo outside the frame fades as it does on a solid page,
// so the frame still shows what will be kept.
for (const theme of ["light", "dark"] as const) {
  test(`fades the photo outside the frame on glass, ${theme}`, async ({ page }) => {
    await page.goto(
      `/?item=photo-cropper&bare=1&motion=reduced&surface=glass&theme=${theme}&pane=1`,
    );
    await page.waitForSelector("html[data-ready]");
    await expect(page.locator(PHOTO).first()).toBeVisible();
    await settled(page);

    const stage = page.locator(STAGE).first();
    await stage.scrollIntoViewIfNeeded();
    const faded = await stage.screenshot();
    await page.addStyleTag({ content: `${FRAME} { box-shadow: none !important; }` });
    const bare = await stage.screenshot();
    // How far the fade moves a pixel of the stage, in levels of 255: about 33 on a solid page.
    const change = await page.evaluate(
      async ([a, b]) => {
        const read = async (png: string) => {
          const bitmap = await createImageBitmap(await (await fetch(png)).blob());
          const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d")!;
          context.drawImage(bitmap, 0, 0);
          return context.getImageData(0, 0, bitmap.width, bitmap.height).data;
        };
        const [one, other] = [await read(a!), await read(b!)];
        let sum = 0;
        for (let i = 0; i < one.length; i += 4)
          for (let channel = 0; channel < 3; channel++)
            sum += Math.abs(one[i + channel]! - other[i + channel]!);
        return sum / ((one.length / 4) * 3);
      },
      [faded, bare].map((shot) => `data:image/png;base64,${shot.toString("base64")}`),
    );
    expect(change).toBeGreaterThanOrEqual(25);
  });
}
