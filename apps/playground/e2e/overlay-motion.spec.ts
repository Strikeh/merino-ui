import { expect, test } from "@playwright/test";
import {
  describeOverlayMotion,
  moves,
  openItem,
  overlayIds,
  settled,
  slowDown,
  type Overlay,
} from "./helpers";

// Intent (bug fix): overlays named `transform` in their transition while their classes set `translate` and
// `scale`, so they jumped to full size and only faded. Their manifests promise a rise or a scale on the
// enter spring, and only a fade with reduced motion. This reads what the browser really moves on each.
const scaleIn = { scale: "0.98 to rest, 252 ms, spring" };
const scaleOut = { scale: "rest to 0.985, 100 ms" };
const riseIn = { translate: "0px 4px to rest, 252 ms, spring" };
const sinkOut = { translate: "rest to 0px 2px, 100 ms" };

const slot = (name: string) => `[data-slot="${name}"]`;
const press =
  (...keys: string[]): Overlay["open"] =>
  async (page) => {
    for (const key of keys) await page.keyboard.press(key);
  };
const click =
  (selector: string): Overlay["open"] =>
  (page) =>
    page.locator(selector).first().click();
const hover =
  (selector: string): Overlay["open"] =>
  (page) =>
    page.locator(selector).first().hover();

/** A drawer of the demo, `away` being where it waits outside its edge, as a share of its own size. */
const drawer = (trigger: string, away: string): Overlay => ({
  popup: slot("drawer"),
  open: (page) => page.getByRole("button", { name: trigger, exact: true }).click(),
  enter: { translate: `${away} to rest, 252 ms, spring` },
  exit: { translate: `rest to ${away}, 220 ms` },
});

const overlays: Record<string, Overlay> = {
  "alert-dialog": {
    popup: slot("alert-dialog"),
    open: click(slot("alert-dialog-trigger")),
    enter: { ...riseIn, ...scaleIn },
    exit: { ...sinkOut, ...scaleOut },
  },
  combobox: {
    popup: slot("combobox-popup"),
    open: press("Tab", "ArrowDown"),
    enter: scaleIn,
    exit: scaleOut,
  },
  "context-menu": {
    popup: slot("context-menu"),
    open: (page) => page.locator(slot("context-menu-trigger")).first().click({ button: "right" }),
    enter: scaleIn,
    exit: scaleOut,
  },
  "date-picker": {
    popup: slot("date-picker-popup"),
    open: click(slot("date-picker-trigger")),
    enter: scaleIn,
    exit: scaleOut,
  },
  dialog: {
    popup: slot("dialog"),
    open: click(slot("dialog-trigger")),
    enter: { ...riseIn, ...scaleIn },
    exit: { ...sinkOut, ...scaleOut },
  },
  drawer: drawer("Filters", "100%"),
  "dropdown-menu": {
    popup: slot("dropdown-menu"),
    open: click(slot("dropdown-menu-trigger")),
    enter: scaleIn,
    exit: scaleOut,
  },
  "hover-card": {
    popup: slot("hover-card"),
    open: hover(slot("hover-card-trigger")),
    enter: scaleIn,
    exit: scaleOut,
  },
  "model-picker": {
    popup: slot("model-picker-popup"),
    open: click(slot("model-picker-trigger")),
    enter: scaleIn,
    exit: scaleOut,
  },
  "navigation-menu": {
    popup: slot("navigation-menu-popup"),
    open: click(slot("navigation-menu-trigger")),
    enter: scaleIn,
    exit: scaleOut,
  },
  popover: {
    popup: slot("popover"),
    open: click(slot("popover-trigger")),
    enter: scaleIn,
    exit: scaleOut,
  },
  select: {
    popup: slot("select-popup"),
    open: click(slot("select-trigger")),
    enter: scaleIn,
    exit: scaleOut,
  },
  "time-field": {
    popup: slot("time-field-popup"),
    open: click(slot("time-field-trigger")),
    enter: scaleIn,
    exit: scaleOut,
  },
  toast: {
    popup: slot("toast"),
    open: click("button"),
    close: click(slot("toast-close")),
    enter: { translate: "0px 16px to rest, 252 ms, spring" },
    exit: { translate: "rest to 0px 2px, 100 ms" },
  },
  tooltip: {
    popup: slot("tooltip"),
    open: hover(slot("tooltip-trigger")),
    enter: scaleIn,
    exit: scaleOut,
  },
};

test("every free overlay has a row in the table", () => {
  expect(Object.keys(overlays).sort()).toEqual(overlayIds("free"));
});

for (const [id, overlay] of Object.entries(overlays)) describeOverlayMotion(id, overlay);

// Intent (bug fix): with reduced motion a closing drawer slid out by its full size while it faded. Its
// manifest promises only a fade, whichever edge it belongs to.
const sheet = drawer("Orders", "0px 100%");
for (const [name, overlay] of Object.entries({
  "drawer on the left": drawer("Navigation", "-100%"),
  "drawer at the bottom": drawer("Share", "0px 100%"),
  "drawer with snap points": {
    ...sheet,
    // The snap offset is known once the sheet is measured, so it also travels to its part height.
    enter: {
      ...sheet.enter,
      transform: "translateY(0px) to translateY(384px), 272 ms, spring",
    },
  },
}))
  describeOverlayMotion("drawer", overlay, name);

for (const { id, role, name } of [
  { id: "checkbox", role: "checkbox", name: "Send me product updates" },
  { id: "radio-group", role: "radio", name: "Free" },
] as const) {
  for (const media of ["no-preference", "reduce"] as const) {
    const full = media === "no-preference";
    test(`${id} mark ${full ? "scales in" : "only fades"} with ${full ? "full" : "reduced"} motion`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: media });
      await openItem(page, id);
      await settled(page);
      await slowDown(page);
      const control = page.getByRole(role, { name });
      await control.click();
      await expect
        .poll(() => moves(control.locator("[data-slot$=indicator]")))
        .toEqual(
          full
            ? { opacity: "0 to 1, 100 ms", scale: "0.98 to rest, 196 ms, spring" }
            : { opacity: "0 to 1, 120 ms" },
        );
    });
  }
}

// Intent: a toast rises on translate and is swiped on transform, and its transition names both. The swipe
// must not ease after the pointer, and a toast let go early must spring back.
test("a toast follows a swipe without easing and springs back when let go early", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openItem(page, "toast");
  await page.locator("button").first().click();
  const toast = page.locator(slot("toast"));
  await expect(toast).toBeVisible();
  await settled(page);
  const rest = await toast.boundingBox();
  if (!rest) throw new Error("the toast has no box");
  await slowDown(page);
  const y = rest.y + 12;
  await page.mouse.move(rest.x + 120, y);
  await page.mouse.down();
  await page.mouse.move(rest.x + 121, y);
  // Under the 40 px that dismiss a toast.
  await page.mouse.move(rest.x + 141, y);
  await expect.poll(async () => (await toast.boundingBox())?.x).toBeGreaterThan(rest.x);
  expect(await moves(toast)).toEqual({});
  await page.mouse.up();
  await expect
    .poll(() => moves(toast))
    .toEqual({ transform: "translateX(20px) translateY(0px) scale(1) to rest, 252 ms, spring" });
  await page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
  expect((await toast.boundingBox())?.x).toBe(rest.x);
});
