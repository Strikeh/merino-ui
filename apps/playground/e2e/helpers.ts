import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Locator, type Page } from "@playwright/test";

const registryDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../registry");

/** Every component, block and screen folder that ships a demo; the contract requires one each. */
export const itemIds: string[] = ["components", "blocks", "screens"]
  .flatMap((kind) => {
    const dir = path.join(registryDir, kind);
    return existsSync(dir)
      ? readdirSync(dir, { withFileTypes: true })
          .filter(
            (entry) =>
              entry.isDirectory() &&
              existsSync(path.join(dir, entry.name, `${entry.name}.demo.tsx`)),
          )
          .map((entry) => entry.name)
      : [];
  })
  .sort();

/** What `openItem` can show of a component: its demo, as undefined, and each of its examples by name. */
export function viewsOf(id: string): Array<string | undefined> {
  const examples = readdirSync(path.join(registryDir, "components", id))
    .filter((file) => file.endsWith(".example.tsx"))
    .map((file) => file.replace(".example.tsx", ""));
  return [undefined, ...examples.sort()];
}

/** Every motion recipe folder that ships a demo. They have their own spec, so no component suite walks them. */
export const motionIds: string[] = (() => {
  const dir = path.join(registryDir, "motion");
  return existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter(
          (entry) =>
            entry.isDirectory() && existsSync(path.join(dir, entry.name, `${entry.name}.demo.tsx`)),
        )
        .map((entry) => entry.name)
        .sort()
    : [];
})();

/** Every demo and example, or other `files`, that `shows` picks by its own source and the code its item ships. */
function viewsWhere(
  shows: (view: string, shipped: string) => boolean,
  files = /\.(?:demo|example)\.tsx$/,
): Array<{ id: string; example?: string }> {
  return [...itemIds, ...motionIds].flatMap((id) => {
    const dir = ["components", "blocks", "screens", "motion"]
      .map((kind) => path.join(registryDir, kind, id))
      .find((folder) => existsSync(folder))!;
    const read = (file: string) => readFileSync(path.join(dir, file), "utf8");
    const manifest = JSON.parse(read("manifest.json")) as { files: Array<{ path: string }> };
    const shipped = manifest.files.map((file) => read(file.path)).join("\n");
    return readdirSync(dir)
      .filter((file) => files.test(file))
      .filter((file) => shows(read(file), shipped))
      .map((file) => {
        const example = /^(.+)\.example\.tsx$/.exec(file)?.[1];
        return example ? { id, example } : { id };
      });
  });
}

/**
 * Every demo and example whose own source writes a plain control, or dresses a part that comes without a
 * look, such as Dialog's trigger. The other views draw only items, whose own specs measure them.
 */
export const drawnViews = viewsWhere((view) =>
  /<(?:button|input|textarea|select|a)\b|<\w+(?:Trigger|Close|Control)\b[^>]*\bclassName=/.test(
    view,
  ),
);

/** It gives an address, or its item writes a link of its own. A `.href` read off a URL is a picture's. */
const showsLink = (view: string, shipped: string) =>
  /(?<!\.)href/i.test(view) || /<(?:a|Link)\b/.test(shipped);
/** Every demo and example that can show a link. */
export const linkedViews = viewsWhere(showsLink);
/** Every demo and example that can show monospaced text: its own source or the code its item ships writes some. */
export const codeViews = viewsWhere((view, shipped) =>
  /<(?:code|kbd|pre|samp|CodeBlock)\b|\bfont-(?:code|mono)\b/.test(view + shipped),
);
/** Every item whose part on the documentation site, the one its settings change, can show a link. */
export const linkedPlays = viewsWhere(showsLink, /\.play\.tsx$/).map(({ id }) => id);

/** Every component of a tier whose popup starts away from its resting place or size, by its classes. */
export function overlayIds(tier: "free" | "pro"): string[] {
  const dir = path.join(registryDir, "components");
  return itemIds.filter((id) => {
    const source = path.join(dir, id, `${id}.tsx`);
    if (!existsSync(source)) return false;
    const manifest = JSON.parse(readFileSync(path.join(dir, id, "manifest.json"), "utf8")) as {
      tier: string;
    };
    return (
      manifest.tier === tier &&
      /data-starting-style:(?:(?:translate|scale)-|\[(?:translate|scale):)/.test(
        readFileSync(source, "utf8"),
      )
    );
  });
}

export const accents = [
  "neutral",
  "azure",
  "glacier",
  "cobalt",
  "iris",
  "heather",
  "rose",
  "ember",
  "meadow",
  "jade",
] as const;
export const themes = ["light", "dark"] as const;
export const widths = [360, 768, 1280] as const;

/** neutral-550 on light and neutral-500 on dark, the colour of --merino-border-control. */
export const controlLine = { light: "oklch(0.59 0.012 255)", dark: "oklch(0.64 0.011 255)" };

export interface Probe {
  selector: string;
  hook: string;
  property: string;
  open?: boolean;
  accent?: boolean;
  /** False when the probe has one value in both themes, so only the override is tested. */
  themed?: boolean;
}
export interface Step {
  press: string;
  expectFocus?: string;
  expectVisible?: string;
  expectHidden?: string;
  expectAttr?: { selector: string; name: string; value: string };
}

export async function openItem(
  page: Page,
  id: string,
  options: {
    /** An example or fixture to show instead of the demo, named without `.example.tsx` or `.fixture.tsx`. */
    example?: string;
    theme?: string;
    accent?: string;
    open?: boolean;
    motion?: string;
    feel?: string;
    density?: string;
    bare?: boolean;
  } = {},
): Promise<void> {
  const q = new URLSearchParams({ item: id });
  if (options.example) q.set("example", options.example);
  if (options.theme) q.set("theme", options.theme);
  if (options.accent) q.set("accent", options.accent);
  if (options.motion) q.set("motion", options.motion);
  if (options.feel) q.set("feel", options.feel);
  if (options.density) q.set("density", options.density);
  if (options.open) q.set("open", "1");
  if (options.bare !== false) q.set("bare", "1");
  await page.goto(`/?${q.toString()}`);
  await page.waitForSelector("html[data-ready]");
  await page.evaluate(() => document.fonts.ready);
  // An avatar shows its initials until its picture has loaded, after the page's own load.
  await page.waitForFunction(
    () => document.querySelector('[data-slot="avatar-image"][data-loading]') === null,
  );
}

/** Fills the first control with this label and presses the keys after it, as a step for a table of cases. */
export const fill =
  (label: string, text: string, ...keys: string[]) =>
  async (page: Page): Promise<void> => {
    await page
      .getByLabel(label, { exact: true })
      .and(page.locator("input, textarea"))
      .first()
      .fill(text);
    for (const key of keys) await page.keyboard.press(key);
  };

/**
 * Overlays enter from a starting style and fade in. Wait for that to finish, so a read or an axe
 * run sees settled colours instead of a blend. Endless animations, such as a spinner, are skipped.
 */
export async function settled(page: Page): Promise<void> {
  await page.waitForFunction(() => document.querySelector("[data-starting-style]") === null);
  // Polled, not `animation.finished`: a transition in a see-through layer, such as a hidden
  // scrollbar's thumb, reads finished while that promise still waits for a frame to be drawn.
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (animation) =>
          animation.effect?.getComputedTiming().iterations === Infinity ||
          (!animation.pending && animation.playState !== "running"),
      ),
  );
}

/**
 * Hides the page and shows it again, as a tab or a panel that stays mounted does. Gives the place of a part
 * at rest and every place it is drawn at in the half second after.
 */
export async function placesAfterHiding(
  page: Page,
  part: string,
): Promise<{ rest: string; shown: string[] }> {
  return page.getByTestId("stage").evaluate(async (stage, selector) => {
    const place = () => {
      const found = document.querySelector(selector);
      if (!found) return "gone";
      const { x, y, width } = found.getBoundingClientRect();
      return [x, y, width].map((length) => length.toFixed(1)).join(", ");
    };
    const nextFrame = () => new Promise((drawn) => requestAnimationFrame(drawn));
    /** One frame lays the page out, and the next one starts with what that one painted. */
    const show = async (display: string) => {
      stage.style.display = display;
      await nextFrame();
      await nextFrame();
    };
    const rest = place();
    await show("none");
    await show("");
    const shown = new Set<string>();
    for (let look = 0; look < 30; look += 1) {
      shown.add(place());
      await nextFrame();
    }
    return { rest, shown: [...shown] };
  }, part);
}

/**
 * Taps a control and waits until what the tap brings up is in place. A tap resolves before the page has drawn
 * its answer, and until then nothing says that something is still to come: `settled` alone sees a page at rest.
 */
export async function tapAndSettle(control: Locator): Promise<void> {
  const element = await control.elementHandle();
  const answered = await element.evaluateHandle((target) => ({
    drawn: new Promise<void>((done) =>
      target.addEventListener(
        "click",
        // Two frames: a popup is mounted at its starting place in one and sets off from there in the next.
        () => requestAnimationFrame(() => requestAnimationFrame(() => done())),
        { once: true, capture: true },
      ),
    ),
  }));
  await control.tap();
  await answered.evaluate(({ drawn }) => drawn);
  await settled(control.page());
}

/**
 * The characters `row` draws, read from left to right on screen, with every kind of space as " ". A
 * rolling digit has ten or more rows of text and counts as the one that shows in its window, so the
 * text of the hidden rows never counts.
 */
export async function drawnText(row: Locator): Promise<string> {
  return row.evaluate((element) => {
    const drawn: Array<{ left: number; character: string }> = [];
    const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    for (let node = texts.nextNode() as Text | null; node; node = texts.nextNode() as Text | null) {
      if (node.parentElement!.closest(".sr-only")) continue;
      const range = document.createRange();
      for (let at = 0; at < node.length; at += 1) {
        range.setStart(node, at);
        range.setEnd(node, at + 1);
        const { left, top, bottom, width } = range.getBoundingClientRect();
        // Direction marks, as Hebrew and Arabic formats hold, take no room.
        if (width === 0) continue;
        const middle = (top + bottom) / 2;
        let shows = true;
        for (let box = node.parentElement!; box !== element; box = box.parentElement!) {
          if (getComputedStyle(box).overflowY === "visible") continue;
          const window = box.getBoundingClientRect();
          if (middle < window.top || middle > window.bottom) shows = false;
        }
        if (shows) drawn.push({ left, character: node.data[at]! });
      }
    }
    return drawn
      .sort((a, b) => a.left - b.left)
      .map(({ character }) => character.replace(/\s/, " "))
      .join("");
  });
}

/** How far each row of text in `block` stays, in whole px, from the side of the block where the page starts. */
export async function rowOffsets(block: Locator): Promise<number[]> {
  return block.evaluate((element) => {
    const fromRight = getComputedStyle(document.documentElement).direction === "rtl";
    const side = element.getBoundingClientRect();
    const range = document.createRange();
    const rows = new Map<number, number>();
    const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    while (texts.nextNode()) {
      range.selectNodeContents(texts.currentNode);
      for (const { left, right, bottom, width } of range.getClientRects()) {
        if (width === 0) continue;
        const offset = Math.abs(Math.round(fromRight ? side.right - right : left - side.left));
        const row = Math.round(bottom);
        rows.set(row, Math.min(rows.get(row) ?? Infinity, offset));
      }
    }
    return [...rows.values()];
  });
}

/** Adds the same words to the page as plain text beside `row`, to read what the browser makes of them. */
export async function plainTextBeside(row: Locator, text: string): Promise<Locator> {
  await row.evaluate((element, text) => {
    const plain = document.createElement("span");
    plain.id = "plain-text";
    // A block of its own, so the figure beside it has no say in its order.
    plain.style.cssText = "display: inline-block; white-space: nowrap";
    plain.textContent = text;
    element.after(plain);
  }, text);
  return row.page().locator("#plain-text");
}

/**
 * Where the characters of `line` do not all stand on one line, as "0.75 px at 1.12: 0 0 -1": the place on the
 * page and its zoom, then how many pixels each character stands below the first. A browser rounds a baseline
 * to whole pixels, so a digit that is off by a fraction shows only at some places. This moves the page down
 * by a sixteenth of a pixel at a time, at full size and at 112%, where no text size is a whole number of
 * pixels, as browser zoom and a scaled screen leave most of them.
 *
 * Every character becomes an "H", whose foot is the baseline, and `row`, the row of digits, gets one more
 * that is plain text, so that a figure of digits alone has something to stand beside.
 */
export async function offTheLine(row: Locator, line: Locator = row): Promise<string[]> {
  const page = row.page();
  await page.addStyleTag({
    // A new zoom changes the length of an em, which would set every digit rolling.
    content: `*, ::before, ::after { background: none !important; color: #000 !important; text-decoration: none !important; transition: none !important; }
      html { background: #fff !important; }`,
  });
  await row.evaluate((element) => {
    const plain = document.createElement("span");
    plain.textContent = "H";
    element.append(plain);
  });
  await line.evaluate((element) => {
    const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    for (let node = texts.nextNode() as Text | null; node; node = texts.nextNode() as Text | null)
      node.data = node.data.replace(/\S/g, "H");
  });
  const off: string[] = [];
  for (const zoom of [1, 1.12])
    for (let sixteenths = 0; sixteenths < 16; sixteenths += 1) {
      const place = sixteenths / 16;
      const cells = await line.evaluate(
        (element, { place, zoom }) => {
          document.documentElement.style.setProperty("zoom", String(zoom));
          document.body.style.paddingTop = `${place / zoom}px`;
          const found: Array<{ left: number; right: number; top: number; bottom: number }> = [];
          const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
          const range = document.createRange();
          for (let node = texts.nextNode(); node; node = texts.nextNode()) {
            if (!node.textContent!.trim() || node.parentElement!.closest(".sr-only")) continue;
            // A rolling digit has ten or more numerals and shows the one in its window.
            let box = node.parentElement!;
            while (box !== element && getComputedStyle(box).overflowY === "visible")
              box = box.parentElement!;
            range.selectNodeContents(node);
            const { left, right, top, bottom } = range.getBoundingClientRect();
            const window = box.getBoundingClientRect();
            const middle = (top + bottom) / 2;
            if (middle > window.top && middle < window.bottom)
              found.push({ left, right, top, bottom });
          }
          return found;
        },
        { place, zoom },
      );
      const x = Math.floor(Math.min(...cells.map((cell) => cell.left)));
      const y = Math.floor(Math.min(...cells.map((cell) => cell.top)));
      const width = Math.ceil(Math.max(...cells.map((cell) => cell.right))) - x;
      const height = Math.ceil(Math.max(...cells.map((cell) => cell.bottom))) - y;
      const picture = (await page.screenshot({ clip: { x, y, width, height } })).toString("base64");
      const feet = await page.evaluate(
        async ({ picture, columns }) => {
          const image = new Image();
          image.src = `data:image/png;base64,${picture}`;
          await image.decode();
          const context = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
          context.drawImage(image, 0, 0);
          return columns.map(([from, to]) => {
            const { data, width, height } = context.getImageData(
              from!,
              0,
              to! - from!,
              image.height,
            );
            for (let row = height - 1; row >= 0; row -= 1)
              for (let column = 0; column < width; column += 1)
                if (data[(row * width + column) * 4]! < 128) return row;
            throw new Error("a character of the line draws nothing");
          });
        },
        {
          picture,
          columns: cells.map(({ left, right }) => [Math.ceil(left) - x, Math.floor(right) - x]),
        },
      );
      if (new Set(feet).size > 1)
        off.push(`${place} px at ${zoom}: ${feet.map((foot) => foot - feet[0]!).join(" ")}`);
    }
  return off;
}

/**
 * The height a finger has on each link on screen that stands on its own, by the link's name. A link inside a
 * sentence is left out.
 */
export async function linkHeights(page: Page): Promise<Array<{ name: string; height: number }>> {
  await settled(page);
  return page.evaluate(() => {
    if (!matchMedia("(pointer: coarse)").matches) throw new Error("the page has no touch screen");
    const inSentence = (part: Element): boolean => {
      const box = part.parentElement!;
      const { display } = getComputedStyle(box);
      // What lies in a row or a grid is a box of its own there, whatever stands beside it.
      if (/flex|grid/.test(display)) return false;
      const wordsBeside = [...box.childNodes].some(
        (node) =>
          node !== part &&
          /\p{L}/u.test(node.textContent ?? "") &&
          (!(node instanceof Element) || getComputedStyle(node).display.startsWith("inline")),
      );
      return wordsBeside || (/^(?:inline|contents)/.test(display) && inSentence(box));
    };
    // A quarter of a pixel, since most lines of text are not a whole number of pixels high.
    const step = 0.25;
    return [...document.querySelectorAll<HTMLElement>("a[href]")].flatMap((link) => {
      if (link.closest("[inert], [aria-hidden='true']") || inSentence(link)) return [];
      if (!link.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return [];
      link.scrollIntoView({ block: "center", inline: "center" });
      const { left, top, width, height } = link.getClientRects()[0]!;
      const middle = top + height / 2;
      const hits = (y: number) =>
        link.contains(document.elementFromPoint(left + width / 2, y)) ? 1 : 0;
      let steps = hits(middle);
      for (let y = middle - step; steps && hits(y); y -= step) steps += 1;
      for (let y = middle + step; steps && hits(y); y += step) steps += 1;
      const name = link.ariaLabel || link.textContent;
      return [{ name: name.trim(), height: steps * step }];
    });
  });
}

/** Puts the element `selector` names in a scroll container of the given size, as a caller would. */
export async function wrapInScroller(
  page: Page,
  selector: string,
  size: { width?: number; height?: number },
): Promise<void> {
  await page.locator(selector).evaluate((element, { width, height }) => {
    const scroller = document.createElement("div");
    scroller.id = "scroller";
    scroller.style.overflow = "auto";
    if (width !== undefined) scroller.style.width = `${width}px`;
    if (height !== undefined) scroller.style.height = `${height}px`;
    element.before(scroller);
    scroller.append(element);
  }, size);
}

/**
 * True when a hit test at the point finds this control. A browser answers a screen reader that asks what
 * stands at a point, as touch exploration does, with the same hit test.
 */
export async function standsAt(control: Locator, x: number, y: number): Promise<boolean> {
  return control.evaluate((element, [x, y]) => document.elementFromPoint(x, y) === element, [
    x,
    y,
  ] as [number, number]);
}

/**
 * For each control `selector` finds, whether a press 21.5 px from its middle, on every side, still lands on
 * it: the last whole pixel of a 44 px target. A control's box says too little, as a frame can clip the
 * control and a hit area can reach past it.
 */
export async function fills44(page: Page, selector: string): Promise<boolean[]> {
  return page.locator(selector).evaluateAll((controls) =>
    controls.map((control) => {
      const box = control.getBoundingClientRect();
      const x = (box.left + box.right) / 2;
      const y = (box.top + box.bottom) / 2;
      return [
        [0, -21.5],
        [0, 21.5],
        [-21.5, 0],
        [21.5, 0],
      ].every(([dx, dy]) => control.contains(document.elementFromPoint(x + dx!, y + dy!)));
    }),
  );
}

/** The corners in px of each part in a frame, clockwise from the top left, as the browser applies them. */
export async function cornersIn(frame: Locator): Promise<number[][]> {
  return frame.evaluate((frame) =>
    [...frame.children]
      .filter((part) => part.matches("[data-slot]:not([data-slot$=divider])"))
      .map((part) => {
        const style = getComputedStyle(part);
        return [
          style.borderTopLeftRadius,
          style.borderTopRightRadius,
          style.borderBottomRightRadius,
          style.borderBottomLeftRadius,
        ].map(parseFloat);
      }),
  );
}

/**
 * Puts a finger down at `from`, moves it to `to` in steps and lifts it. Chromium only, which moves a finger
 * that lands beside a control onto it: from up to 10 px away, or 16 px for a finger with a radius of 16 px
 * or more.
 *
 * Without `apart`, whether the page glides on after the finger lifts depends on how fast the machine sends
 * the moves, so a test that relies on how far it scrolls gives `apart`: the seconds between two events as
 * the browser reads them. At 0.1 the finger counts as standing still when it lifts, and nothing glides.
 */
export async function dragFinger(
  page: Page,
  from: [x: number, y: number],
  to: [x: number, y: number],
  radius = 1,
  apart?: number,
): Promise<void> {
  const session = await page.context().newCDPSession(page);
  const started = Date.now() / 1000;
  let sent = 0;
  const send = (
    type: "touchStart" | "touchMove" | "touchEnd",
    touchPoints: Array<{ x: number; y: number }>,
  ) =>
    session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: touchPoints.map((point) => ({ ...point, radiusX: radius, radiusY: radius })),
      ...(apart === undefined ? {} : { timestamp: started + apart * sent++ }),
    });
  await send("touchStart", [{ x: from[0], y: from[1] }]);
  for (let step = 1; step <= 6; step++)
    await send("touchMove", [
      { x: from[0] + ((to[0] - from[0]) * step) / 6, y: from[1] + ((to[1] - from[1]) * step) / 6 },
    ]);
  await send("touchEnd", []);
}

/**
 * The same as `dragFinger`, on a page that still glides from a swipe. No listener can cancel that touch, so
 * a control's own answer to it shows. The items are held in place while the page glides behind them: the
 * finger then lands where it should however slow the machine is.
 */
export async function dragFingerWhileGliding(
  page: Page,
  from: [x: number, y: number],
  to: [x: number, y: number] = from,
): Promise<void> {
  await page.evaluate(() => {
    document.documentElement.style.height = "20000px";
    Object.assign(document.body.style, { position: "fixed", insetInline: "0" });
  });
  const session = await page.context().newCDPSession(page);
  // The browser takes the speed of the swipe from these times, so a pause between two calls does not end it.
  const started = Date.now() / 1000;
  const { width, height } = page.viewportSize()!;
  for (let step = 0; step <= 6; step++)
    await session.send("Input.dispatchTouchEvent", {
      type: step === 0 ? "touchStart" : step === 6 ? "touchEnd" : "touchMove",
      touchPoints: step === 6 ? [] : [{ x: width - 20, y: height - 20 - step * 30 }],
      timestamp: started + step * 0.01,
    });
  await page.waitForFunction(() => window.scrollY > 200);

  const landing = page.evaluate(
    () =>
      new Promise((resolve) =>
        document.addEventListener(
          "touchstart",
          (event) => {
            const on = (event.target as Element).getAttribute("type");
            resolve({ on, cancelable: event.cancelable });
          },
          { once: true, capture: true, passive: true },
        ),
      ),
  );
  await dragFinger(page, from, to);
  expect(await landing, "a finger on a slider while the page glides").toEqual({
    on: "range",
    cancelable: false,
  });
}

/** The focused element's label, and how many pixels of it, or of `ring` around it, the scroller cuts off. */
export async function readFocusInScroller(
  page: Page,
  ring = 0,
): Promise<{ label: string | null; cut: number }> {
  return page.evaluate((ring) => {
    const item = document.activeElement!.getBoundingClientRect();
    const scroller = document.querySelector("#scroller")!.getBoundingClientRect();
    const cut = Math.max(
      0,
      scroller.left - (item.left - ring),
      item.right + ring - scroller.right,
      scroller.top - item.top,
      item.bottom - scroller.bottom,
    );
    return { label: document.activeElement!.textContent, cut: Math.round(cut) };
  }, ring);
}

/**
 * Names the focused control when a box around it cuts its focus ring away on some side, and null when
 * the ring is whole, drawn inside the control's edge, or not a ring at all. The ring may sit on the
 * control or on the field that holds it.
 */
export async function cutOffFocusRing(page: Page): Promise<string | null> {
  return page.evaluate(() => {
    const focused = document.activeElement;
    if (!focused || focused === document.body) return null;
    const ringWidth = (element: Element): { width: number; inside: boolean } | null => {
      const layers = getComputedStyle(element).boxShadow.split(/,(?![^(]*\))/);
      const rings = layers
        .filter((layer) => !layer.includes("rgba(0, 0, 0, 0)"))
        .map((layer) => ({
          inside: layer.includes("inset"),
          // A ring has no offset and no blur, only a spread; two pixels tell it from a hairline.
          width: Number(/ 0px 0px 0px (\d+(?:\.\d+)?)px/.exec(` ${layer}`)?.[1] ?? 0),
        }))
        .filter((ring) => ring.width >= 2);
      return rings.sort((a, b) => b.width - a.width)[0] ?? null;
    };
    const cutSides = (element: Element, width: number): string[] => {
      const box = element.getBoundingClientRect();
      const sides = new Set<string>();
      // The outer half of the ring is the part with colour.
      const lost = (pixels: number) => pixels >= width / 2;
      for (let clip = element.parentElement; clip; clip = clip.parentElement) {
        if (clip === document.body || clip === document.documentElement) break;
        const { overflowX, overflowY } = getComputedStyle(clip);
        const edge = clip.getBoundingClientRect();
        const left = edge.left + clip.clientLeft;
        const top = edge.top + clip.clientTop;
        if (overflowX !== "visible") {
          if (lost(left - (box.left - width))) sides.add("left");
          if (lost(box.right + width - (left + clip.clientWidth))) sides.add("right");
        }
        if (overflowY !== "visible") {
          if (lost(top - (box.top - width))) sides.add("top");
          if (lost(box.bottom + width - (top + clip.clientHeight))) sides.add("bottom");
        }
      }
      return [...sides];
    };
    let cut: string | null = null;
    let element: Element | null = focused;
    for (let level = 0; element && level < 6; level++, element = element.parentElement) {
      const ring = ringWidth(element);
      if (!ring) continue;
      const sides = ring.inside ? [] : cutSides(element, ring.width);
      if (sides.length === 0) return null;
      cut ??= `${element.getAttribute("data-slot") ?? element.tagName}: ${sides.join(", ")}`;
    }
    return cut;
  });
}

export async function itemData(
  page: Page,
  id: string,
): Promise<{ themeProbe: Probe; keyboardPath: Step[] }> {
  const data = await page.evaluate(
    (wanted) =>
      (window as unknown as { __merino: { items: Array<{ id: string }> } }).__merino.items.find(
        (i) => i.id === wanted,
      ),
    id,
  );
  if (!data) throw new Error(`playground has no item ${id}`);
  return data as unknown as { themeProbe: Probe; keyboardPath: Step[] };
}

export interface ControlHeight {
  size: "sm" | "md" | "lg";
  /** The density the playground applied, so a spec can tell the setting took effect. */
  density: string;
  coarse: boolean;
  height: number;
  /** The size's control height token, raised to the 44 px hit minimum on a coarse pointer. */
  expected: number;
}

/**
 * Reads the bordered box of the first sm, md and lg control of an item on the open page beside the
 * height its size asks for. Heights need layout, so callers run in Chromium.
 */
export async function controlHeights(
  page: Page,
  id: string,
  control: string,
): Promise<ControlHeight[]> {
  return page.evaluate(
    ({ id, control }) => {
      const root = getComputedStyle(document.documentElement);
      const density = document.documentElement.dataset["density"] ?? "compact";
      const coarse = matchMedia("(pointer: coarse)").matches;
      const hit = parseFloat(root.getPropertyValue("--merino-hit-min"));
      return (["sm", "md", "lg"] as const).map((size) => {
        const token = parseFloat(root.getPropertyValue(`--merino-control-h-${size}`));
        const el = document.querySelector(`[data-slot="${id}"][data-size="${size}"] ${control}`);
        return {
          size,
          density,
          coarse,
          height: el ? el.getBoundingClientRect().height : NaN,
          expected: coarse ? Math.max(token, hit) : token,
        };
      });
    },
    { id, control },
  );
}

export interface Mark {
  selector: string;
  /** For a `box-shadow` the first shadow that draws a colour counts, such as an inset bar or a ring. */
  property: string;
  pseudo?: "::after";
  /**
   * What lies behind the mark: a surface token, by default `surface`, a card. On a tint or a dimmed page
   * the item draws that itself, and then it is measured as drawn: `gap` is the mark's first shadow, and a
   * mark that is a shadow too is the second; `parent` is the background of the element that holds the mark.
   */
  on?: "surface" | "surface-raised" | "surface-overlay" | "surface-sunken" | "gap" | "parent";
}

/** The foundation sets every reduced token to 120 ms, so a reduced animation never runs longer. */
export const REDUCED_MS = 120;

export interface MotionMode {
  label: string;
  reduced: boolean;
  /** True when reduced motion comes from data-motion="reduced" rather than the system setting. */
  attribute: boolean;
}

export const motionModes: readonly MotionMode[] = [
  { label: "full motion", reduced: false, attribute: false },
  { label: "reduced motion from the system setting", reduced: true, attribute: false },
  { label: 'reduced motion from data-motion="reduced"', reduced: true, attribute: true },
];

export async function openInMode(page: Page, id: string, mode: MotionMode): Promise<void> {
  await page.emulateMedia({
    reducedMotion: mode.reduced && !mode.attribute ? "reduce" : "no-preference",
  });
  await openItem(page, id, mode.attribute ? { motion: "reduced" } : {});
}

export async function slowDown(page: Page): Promise<void> {
  // A slow clock keeps a 100 ms transition readable; the durations the browser reports stay the real ones.
  const session = await page.context().newCDPSession(page);
  await session.send("Animation.enable");
  await session.send("Animation.setPlaybackRate", { playbackRate: 0.05 });
}

/**
 * What the transitions running on the first element of `target` move, by property, as
 * "0.98 to rest, 252 ms, spring". Rest is the element's own size and place: the browser reports it as
 * `none`, `1`, `0px` or `translate(0px)`, and runs a transition between two of those although nothing
 * moves. A panel's width and height are left out: Navigation menu eases those when another button is
 * hovered, which is not how a panel enters.
 */
export async function moves(target: Locator): Promise<Record<string, string>> {
  return target.evaluateAll((elements) => {
    const place = (property: string, value: unknown) =>
      property !== "opacity" && /^(?:none|1|0px(?: 0px)?|translate\(0px\))$/.test(String(value))
        ? "rest"
        : String(value);
    const found: Record<string, string> = {};
    for (const animation of elements[0]?.getAnimations() ?? []) {
      if (!(animation instanceof CSSTransition)) continue;
      const property = animation.transitionProperty;
      if (property === "width" || property === "height") continue;
      const effect = animation.effect as KeyframeEffect;
      const [from, to] = effect.getKeyframes().map((frame) => place(property, frame[property]));
      if (from === to) continue;
      const { duration, easing } = effect.getTiming();
      const curve = easing?.startsWith("linear(") ? ", spring" : "";
      found[property] = `${from} to ${to}, ${String(duration)} ms${curve}`;
    }
    return found;
  });
}

export interface Overlay {
  /** The element that enters and leaves. */
  popup: string;
  open: (page: Page) => Promise<void>;
  /** Escape when absent. */
  close?: (page: Page) => Promise<void>;
  /** What moves beside the fade with full motion. */
  enter: Record<string, string>;
  exit: Record<string, string>;
}

/**
 * Opens and closes an overlay in Chromium with full and reduced motion and reads what moves each way.
 * `name` tells the overlays of one demo apart.
 */
export function describeOverlayMotion(id: string, overlay: Overlay, name = id): void {
  for (const mode of motionModes) {
    const full = !mode.reduced;
    test(`${name} ${full ? "moves in and out" : "only fades"} with ${mode.label}`, async ({
      page,
    }) => {
      await openInMode(page, id, mode);
      await settled(page);
      await slowDown(page);
      await overlay.open(page);
      await expect
        .poll(() => moves(page.locator(overlay.popup)))
        .toEqual(
          full ? { opacity: "0 to 1, 110 ms", ...overlay.enter } : { opacity: "0 to 1, 120 ms" },
        );
      await page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
      const rest = await page.locator(overlay.popup).first().boundingBox();
      await (overlay.close ?? ((page) => page.keyboard.press("Escape")))(page);
      await expect
        .poll(() => moves(page.locator(overlay.popup)))
        .toEqual(
          full ? { opacity: "1 to 0, 100 ms", ...overlay.exit } : { opacity: "1 to 0, 90 ms" },
        );
      if (!full) {
        // A 0 ms move is no transition, so `moves` cannot see a popup that jumps away before it fades.
        // Within 0.05 px: Base UI holds a closing Navigation menu at the size it read as text
        // ("144.281px"), which the browser cuts down to its 1/64 px grid, a step below the panel at rest.
        const kept = Object.entries(rest!).map(([side, px]) => [side, expect.closeTo(px, 1)]);
        expect(await page.locator(overlay.popup).first().boundingBox()).toEqual(
          Object.fromEntries(kept),
        );
      }
    });
  }
}

export async function tokenMs(page: Page, variable: string): Promise<number> {
  return page.evaluate((name) => {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    // The browser may serialise a time token as 0.22s or 220ms.
    return value.endsWith("ms") ? Number.parseFloat(value) : Number.parseFloat(value) * 1000;
  }, variable);
}

/**
 * An easing token as the browser resolves it on an element, with its whitespace removed. The built
 * stylesheet minifies the token's text (.2 for 0.2), so its raw value does not match what a
 * transition reports.
 */
export async function easingOf(page: Page, variable: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement("div");
    probe.style.transitionTimingFunction = `var(${name})`;
    document.body.append(probe);
    const resolved = getComputedStyle(probe).transitionTimingFunction;
    probe.remove();
    return resolved.replace(/\s/g, "");
  }, variable);
}

export interface Transition {
  /** In camel case, as an inline style names it: strokeWidth, not stroke-width. */
  property: string;
  duration: number;
  /** With its whitespace removed. */
  easing: string;
}

/**
 * Focuses a slider input, presses one key and reads the transitions that start under the root.
 * A transition that lasts 0 ms is a jump, not motion, so it is left out.
 */
export async function transitionsAfterKey(
  page: Page,
  options: { root: string; input: string; key: string },
): Promise<Transition[]> {
  await page.locator(options.input).first().focus();
  await page.keyboard.press(options.key);
  const applied = await page
    .locator(options.root)
    .first()
    .evaluate((root) =>
      root.getAnimations({ subtree: true }).map((animation) => {
        // For a CSS transition the timing function sits on the effect; its keyframes read linear.
        const timing = animation.effect?.getTiming();
        return {
          property: (animation as CSSTransition).transitionProperty,
          duration: Number(timing?.duration ?? 0),
          easing: String(timing?.easing ?? ""),
        };
      }),
    );
  return applied
    .filter((a) => a.duration > 0)
    .map((a) => ({
      property: a.property.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase()),
      duration: a.duration,
      easing: a.easing.replace(/\s/g, ""),
    }));
}

/** Each distinct property and duration that moved, as "transform 100", sorted. */
export function movedBy(transitions: Transition[]): string[] {
  return [...new Set(transitions.map((t) => `${t.property} ${t.duration}`))].sort();
}

/**
 * The WCAG ratio between a colour an item draws and what lies behind it, a card by default, at every accent.
 * Painting a pixel turns whatever colour space the browser reports into sRGB bytes. Transitions are
 * switched off first, since a read right after the accent changes would still see the old colour.
 */
export async function ratiosOnCard(
  page: Page,
  mark: Mark,
): Promise<Array<{ hue: string; ratio: number }>> {
  await page.addStyleTag({
    content: "*, *::before, *::after { transition: none !important; }",
  });
  return page.evaluate(
    ({ selector, property, pseudo, on, hues }) => {
      const context = document
        .createElement("canvas")
        .getContext("2d", { willReadFrequently: true })!;
      const luminance = (colour: string) => {
        context.fillStyle = colour;
        context.fillRect(0, 0, 1, 1);
        const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data]
          .slice(0, 3)
          .map((byte) => byte / 255)
          .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [
          number,
          number,
          number,
        ];
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const drawn = document.querySelector(selector);
      if (!drawn) throw new Error(`nothing matches ${selector}`);
      const card = document.createElement("div");
      card.style.backgroundColor = `var(--merino-${on})`;
      document.body.append(card);
      return hues.map((hue) => {
        document.documentElement.setAttribute("data-accent", hue);
        const read = (style: CSSStyleDeclaration, from: string, at = 0) => {
          const value = style.getPropertyValue(from);
          const colour = value
            .match(/[a-z]+\([^)]*\)/g)
            ?.filter((candidate) => candidate !== "rgba(0, 0, 0, 0)")[at];
          // The canvas keeps its last fill when it is given no colour, which would pass for a reading.
          if (!colour) throw new Error(`${selector} draws no colour in ${from}: ${value}`);
          return luminance(colour);
        };
        const mark = getComputedStyle(drawn, pseudo);
        const paper =
          on === "gap"
            ? read(mark, "box-shadow")
            : read(
                getComputedStyle(on === "parent" ? drawn.parentElement! : card),
                "background-color",
              );
        const ink = read(mark, property, on === "gap" && property === "box-shadow" ? 1 : 0);
        const ratio = (Math.max(ink, paper) + 0.05) / (Math.min(ink, paper) + 0.05);
        return { hue, ratio: Number(ratio.toFixed(2)) };
      });
    },
    { on: "surface", ...mark, hues: [...accents] },
  );
}

/** How far the page scrolls sideways, and the names of the controls `selector` finds past either edge. */
export async function readOffScreen(
  page: Page,
  selector: string,
): Promise<{ pageOverflow: number; offScreen: Array<string | null> }> {
  // A selector that finds nothing would report nothing off screen.
  await page.locator(selector).first().waitFor();
  return page.evaluate((selector) => {
    const { scrollWidth, clientWidth } = document.documentElement;
    return {
      pageOverflow: scrollWidth - clientWidth,
      offScreen: [...document.querySelectorAll(selector)]
        .filter((control) => {
          const box = control.getBoundingClientRect();
          return box.left < 0 || box.right > clientWidth;
        })
        .map((control) => control.getAttribute("aria-label")),
    };
  }, selector);
}

/** Black and white squares larger than a letter: the worst photo a word can lie on. */
export const checkerboard = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"><defs><pattern id="p" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="#fff"/><path d="M0 0h24v48h24V24H0z" fill="#000"/></pattern></defs><rect width="400" height="500" fill="url(#p)"/></svg>',
)}`;
