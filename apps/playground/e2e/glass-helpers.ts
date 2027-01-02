import { expect, test, type Locator, type Page } from "@playwright/test";
import { settled } from "./helpers";

/** The glass blur an element or its ::before draws, "" where it draws none. */
export const blurOf = (target: Locator): Promise<string> =>
  target.first().evaluate((el) => {
    const before = getComputedStyle(el, "::before");
    // A ::before that is not drawn still reports its filter.
    const values = [getComputedStyle(el).backdropFilter];
    if (before.content !== "none") values.push(before.backdropFilter);
    return values.find((value) => value !== "none") ?? "";
  });

/** How much of what lies behind an element its background hides, from 0 to 1. */
export const alphaOf = (
  target: Locator,
  pseudo?: "::before",
  paint: "background-color" | "fill" | "stroke" | "--tw-ring-color" = "background-color",
): Promise<number> =>
  target.first().evaluate(
    (el, [part, property]) => {
      const canvas = new OffscreenCanvas(1, 1).getContext("2d")!;
      // A paint canvas cannot read, such as none or an empty property, leaves this in place.
      canvas.fillStyle = "transparent";
      canvas.fillStyle = getComputedStyle(el, part).getPropertyValue(property);
      canvas.fillRect(0, 0, 1, 1);
      return canvas.getImageData(0, 0, 1, 1).data[3]! / 255;
    },
    [pseudo ?? null, paint] as const,
  );

/**
 * The lowest contrast of the element's text colour against any pixel that lies under the text. With
 * `mark` it reads that paint of the element against every pixel that lies under the element itself.
 */
export async function lowestContrast(
  page: Page,
  text: Locator,
  mark?: "border-top-color" | "background-color" | "fill" | "stroke",
): Promise<number> {
  const color = await text.evaluate(
    (el, paint) => getComputedStyle(el).getPropertyValue(paint),
    mark ?? "color",
  );
  const box = await text.evaluate((el, whole) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const { x, y, width, height } = (whole ? el : range).getBoundingClientRect();
    return { x, y, width, height };
  }, mark !== undefined);
  if (mark) await text.evaluate((el) => el.setAttribute("data-hidden-mark", ""));
  const hide = await page.addStyleTag({
    content: mark
      ? "[data-hidden-mark] { visibility: hidden !important; }"
      : "* { color: transparent !important; caret-color: transparent !important; }",
  });
  const shot = await page.screenshot({ clip: box, animations: "disabled" });
  await hide.evaluate((el) => el.parentNode?.removeChild(el));
  return page.evaluate(
    async ([png, ink]) => {
      const bitmap = await createImageBitmap(await (await fetch(png!)).blob());
      const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d")!;
      const luminance = ([r, g, b]: ArrayLike<number> & Iterable<number>) =>
        [r!, g!, b!]
          .map((v) => v / 255)
          .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
          .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
      context.fillStyle = ink!;
      context.fillRect(0, 0, 1, 1);
      const front = luminance(context.getImageData(0, 0, 1, 1).data);
      context.drawImage(bitmap, 0, 0);
      const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height);
      let lowest = 21;
      for (let i = 0; i < data.length; i += 4) {
        const back = luminance(data.slice(i, i + 3));
        const ratio = (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05);
        lowest = Math.min(lowest, ratio);
      }
      return lowest;
    },
    [`data:image/png;base64,${shot.toString("base64")}`, color],
  );
}

/** How much a pinned body cell hides of a sideways scrolled table: at rest, then under the pointer. */
export async function scrolledPinAlphas(page: Page, item: string): Promise<[number, number]> {
  await page.setViewportSize({ width: 420, height: 900 });
  await page.goto(`/?item=${item}&bare=1&motion=reduced&surface=glass&pane=1`);
  await page.waitForSelector("html[data-ready]");
  const pinned = page
    .locator('tbody [style*="sticky"], tbody [class~="sticky"]')
    .filter({ visible: true })
    .first();
  await pinned.scrollIntoViewIfNeeded();
  const at = (await pinned.boundingBox())!.x;
  await pinned.locator("xpath=..").locator("td").last().scrollIntoViewIfNeeded();
  // A cell that moved with the scroll was not pinned, and its reading would prove nothing.
  expect((await pinned.boundingBox())!.x).toBeCloseTo(at, 0);
  const rest = await alphaOf(pinned);
  await pinned.hover();
  return [rest, await alphaOf(pinned)];
}

/**
 * The see-through marks with a line painted underneath them: a small round or drawn shape whose fill
 * hides less than 60%, over a stroke or a rule that stands earlier in the page.
 */
export const marksShowingALine = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const canvas = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true })!;
    const alpha = (color: string) => {
      if (color === "none") return 0;
      canvas.clearRect(0, 0, 1, 1);
      canvas.fillStyle = color;
      canvas.fillRect(0, 0, 1, 1);
      return canvas.getImageData(0, 0, 1, 1).data[3]! / 255;
    };
    const all = [...document.querySelectorAll("body *")];
    const strokes = all.filter((el) => el instanceof SVGGeometryElement);
    const rules = all.filter((el) => {
      if (el instanceof SVGElement) return false;
      const { width, height } = el.getBoundingClientRect();
      const thin = Math.min(width, height);
      return (
        thin > 0 &&
        thin <= 3 &&
        Math.max(width, height) > 12 &&
        alpha(getComputedStyle(el).backgroundColor) > 0.1
      );
    });
    // What a scroller has moved out of its view is painted nowhere, though it still has a place.
    const painted = (line: Element, { x, y }: DOMPoint) => {
      for (let up = line.parentElement; up && up !== document.body; up = up.parentElement) {
        if (getComputedStyle(up).overflow === "visible") continue;
        const { left, right, top, bottom } = up.getBoundingClientRect();
        if (x < left || x > right || y < top || y > bottom) return false;
      }
      return true;
    };
    return all.flatMap((mark) => {
      const shape = mark instanceof SVGGeometryElement;
      if (mark instanceof SVGElement && !shape) return [];
      const style = getComputedStyle(mark);
      const box = mark.getBoundingClientRect();
      const small = box.width >= 4 && box.height >= 4 && box.width <= 48 && box.height <= 48;
      if (!small || style.visibility === "hidden" || Number(style.opacity) === 0) return [];
      const fill = alpha(shape ? style.fill : style.backgroundColor);
      // No fill at all is an outline or bare text, which hides nothing on solid either.
      if (fill <= 0.02 || fill >= 0.6) return [];
      if (!shape && parseFloat(style.borderTopLeftRadius) < Math.min(box.width, box.height) / 3)
        return [];
      const steps = [0.3, 0.4, 0.5, 0.6, 0.7];
      const points = steps.flatMap((x) =>
        steps.map((y) => new DOMPoint(box.x + box.width * x, box.y + box.height * y)),
      );
      const under = (line: Element) =>
        line !== mark &&
        !mark.contains(line) &&
        line.compareDocumentPosition(mark) & Node.DOCUMENT_POSITION_FOLLOWING;
      const crossed =
        strokes.some((line) => {
          const drawn = getComputedStyle(line);
          const at = line.getScreenCTM();
          if (!under(line) || !at || drawn.stroke === "none" || Number(drawn.opacity) === 0)
            return false;
          const toLine = at.inverse();
          return points.some(
            (point) => line.isPointInStroke(point.matrixTransform(toLine)) && painted(line, point),
          );
        }) ||
        rules.some((line) => {
          const { left, right, top, bottom } = line.getBoundingClientRect();
          return (
            under(line) &&
            points.some(
              (point) =>
                point.x >= left &&
                point.x <= right &&
                point.y >= top &&
                point.y <= bottom &&
                painted(line, point),
            )
          );
        });
      return crossed ? [`${mark.tagName} ${mark.getAttribute("class") ?? ""}`] : [];
    });
  });

/** Where each element whose own background hides what lies behind it stands in the page. */
export const opaqueLayers = (page: Page): Promise<string[]> => page.evaluate(layers, undefined);

/**
 * Of the layers that were opaque on solid, those that now have words, a drawing, a picture or a rule
 * showing through them. Such a layer lies over content, so it has to hide it on glass too.
 */
export const layersShowingContent = (page: Page, opaqueOnSolid: string[]): Promise<string[]> =>
  page.evaluate(layers, opaqueOnSolid);

function layers(opaqueOnSolid: string[] | undefined): string[] {
  const canvas = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true })!;
  const alpha = (color: string) => {
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = color;
    canvas.fillRect(0, 0, 1, 1);
    return canvas.getImageData(0, 0, 1, 1).data[3]! / 255;
  };
  const place = (el: Element) => {
    const path: number[] = [];
    for (let at = el; at.parentElement; at = at.parentElement)
      path.push([...at.parentElement.children].indexOf(at));
    return path.join(".");
  };
  const all = [...document.querySelectorAll("body *")];
  if (!opaqueOnSolid)
    return all
      .filter((el) => alpha(getComputedStyle(el).backgroundColor) >= 0.9)
      .map((el) => place(el));
  const content = all.flatMap((el): { el: Element; box: DOMRect }[] => {
    const style = getComputedStyle(el);
    if (style.visibility === "hidden" || Number(style.opacity) === 0) return [];
    const own = el.getBoundingClientRect();
    // A rule is often one side of a wider element's border.
    const sides = (["Top", "Bottom", "Left", "Right"] as const).flatMap((side) => {
      const thick = parseFloat(style[`border${side}Width`]);
      if (thick === 0 || alpha(style[`border${side}Color`]) <= 0.1) return [];
      const across = side === "Top" || side === "Bottom";
      const x = side === "Right" ? own.right - thick : own.left;
      const y = side === "Bottom" ? own.bottom - thick : own.top;
      const box = new DOMRect(x, y, across ? own.width : thick, across ? thick : own.height);
      return [{ el, box }];
    });
    if (el instanceof SVGGeometryElement || el instanceof HTMLImageElement)
      return [{ el, box: own }];
    if (Math.min(own.width, own.height) <= 3 && alpha(style.backgroundColor) > 0.1)
      return [{ el, box: own }];
    if (alpha(style.color) <= 0.3) return sides;
    const words = [...el.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim())
      .flatMap((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return [...range.getClientRects()].map((box) => ({ el, box }));
      });
    return [...sides, ...words];
  });
  // Hit testing gives the paint order, but skips what takes no pointer.
  const reach = document.createElement("style");
  reach.textContent = "* { pointer-events: auto !important; }";
  document.head.append(reach);
  const inert = [...document.querySelectorAll("[inert]")];
  inert.forEach((el) => el.removeAttribute("inert"));
  const hid = new Set(opaqueOnSolid);
  const found = all.flatMap((layer) => {
    const style = getComputedStyle(layer);
    if (!hid.has(place(layer)) || style.visibility === "hidden" || style.opacity === "0") return [];
    if (style.backdropFilter !== "none" || alpha(style.backgroundColor) >= 0.9) return [];
    const box = layer.getBoundingClientRect();
    if (Math.min(box.width, box.height) < 4) return [];
    const shows = content.some(({ el, box: under }) => {
      if (el.contains(layer) || layer.contains(el)) return false;
      const left = Math.max(box.left, under.left);
      const right = Math.min(box.right, under.right);
      const top = Math.max(box.top, under.top);
      const bottom = Math.min(box.bottom, under.bottom);
      // A hair of overlap is two neighbours that round into each other.
      if (right - left < 1 || bottom - top < 1) return false;
      const stack = document.elementsFromPoint((left + right) / 2, (top + bottom) / 2);
      const over = stack.indexOf(layer);
      const below = stack.indexOf(el);
      if (over < 0 || below <= over) return false;
      return !stack
        .slice(over + 1, below)
        .some(
          (between) =>
            !between.contains(el) && alpha(getComputedStyle(between).backgroundColor) >= 0.9,
        );
    });
    return shows
      ? [`${layer.tagName} ${layer.getAttribute("data-slot") ?? layer.getAttribute("class")}`]
      : [];
  });
  reach.remove();
  inert.forEach((el) => el.setAttribute("inert", ""));
  return found;
}

export const readyOnGlass = async (page: Page, view: string, width = 1280) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`/?${view}&bare=1&motion=reduced&surface=glass&theme=dark`);
  await page.waitForSelector("html[data-ready]");
  // The surface fades in, and a half-faded fill still reads as opaque.
  await settled(page);
};

/** A paint that hides what lies under it, and the view, width and state it does so in. */
export interface CoveringPaint {
  name: string;
  view: string;
  target: string;
  paint?: "background-color" | "fill" | "stroke" | "--tw-ring-color";
  width?: number;
  open?: (page: Page) => Promise<unknown>;
}

// Intent: what hides something on solid hides it on glass, in the states and widths where it does.
export function describeCoveringPaints(paints: readonly CoveringPaint[]): void {
  test.describe("paints over content", () => {
    for (const { name, view, target, paint, width, open } of paints) {
      test(`${name} stays opaque inside a glass panel`, async ({ page }) => {
        await readyOnGlass(page, view, width);
        await open?.(page);
        const painted = page.locator(target).first();
        // A closed drawer or an empty path reports its paint all the same. Not toBeVisible: a dot
        // drawn as a stroke of no length has no box.
        await expect
          .poll(() =>
            painted.evaluate(
              (el) =>
                getComputedStyle(el).visibility === "visible" &&
                (el instanceof SVGPathElement
                  ? !!el.getAttribute("d")
                  : el.getClientRects().length > 0),
            ),
          )
          .toBe(true);
        await expect.poll(() => alphaOf(painted, undefined, paint)).toBeGreaterThanOrEqual(0.9);
        // An opaque layer that blurs would be a second blur inside the panel.
        expect(await blurOf(painted)).toBe("");
      });
    }
  });
}

/** Reads one view on the clearest glass over hard blocks, inside a panel. */
export const openOnClearGlass = async (page: Page, view: string, theme: string) => {
  await page.goto(
    `/?${view}&bare=1&pane=1&motion=reduced&surface=glass&picture=blocks&strength=clear&theme=${theme}`,
  );
  await page.waitForSelector("html[data-ready]");
  await settled(page);
};
