import { expect, test } from "@playwright/test";
import { openItem, settled } from "./helpers";
import { textCursors } from "./text-cursors";

// Intent: the report that a blinking text cursor showed in the middle of some buttons and inside the
// Ctrl key cap. A browser with caret browsing on draws one wherever a press may start selecting text.

test("a press puts no text cursor in any choice, switch or key cap of the demos", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForSelector("html[data-ready]");
  const { pressed, taken } = await textCursors(page);
  expect(taken).toEqual([]);
  // One of each part that took a text cursor, so a demo that no longer draws it is noticed.
  expect(pressed).toEqual(
    expect.arrayContaining(["kbd Tab", "kbd Esc", "radio radio", "radio Low", "switch switch"]),
  );
  // A shortcut and the cap of each of its keys look different and both take the press, under one name.
  expect(pressed.filter((name) => name === "kbd Tab")).toHaveLength(2);
});

test("a press puts no text cursor in the key hint of an open tooltip", async ({ page }) => {
  await openItem(page, "tooltip", { open: true });
  await settled(page);
  const hint = page.locator('[data-slot="tooltip-shortcut"]');
  await hint.click();
  expect(await hint.evaluate((element) => element.contains(getSelection()!.anchorNode))).toBe(
    false,
  );
});
