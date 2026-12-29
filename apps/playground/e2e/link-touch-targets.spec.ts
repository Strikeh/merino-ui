import { expect, test } from "@playwright/test";
import { linkedViews, linkHeights, openItem, tapAndSettle } from "./helpers";

// Intent: a link that stands on its own, such as a finished step or a file in a list, gives a finger 44 px of
// height, whether it is that tall or its target reaches past it. A link inside a sentence is as high as its
// line, since a taller one would cover the lines around it.
test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

// Links also wait in what a press opens: a menu, a drawer, a folded answer. A list of options holds none.
const openers =
  ":is([aria-expanded='false'], [aria-haspopup]):not([aria-haspopup='listbox']):visible:not([inert] *)";

/** Whether a finger can press it: not when it is disabled, nor when a clipped edge hides it however far one scrolls. */
const inReach = (opener: Element) => {
  opener.scrollIntoView({ behavior: "instant", block: "center" });
  const { x, y, width, height } = opener.getBoundingClientRect();
  const pressed = document.elementFromPoint(x + width / 2, y + height / 2);
  return opener.contains(pressed) && !opener.matches(":disabled, [aria-disabled='true']");
};

for (const { id, example } of linkedViews) {
  test(`${id}, ${example ?? "demo"}: a link on its own is 44 px high on touch`, async ({
    page,
  }) => {
    await openItem(page, id, { example });
    const atRest = await linkHeights(page);
    const names = new Set(atRest.map(({ name }) => name));
    const found = [...atRest];
    const count = await page.locator(openers).count();
    // Each opener is pressed on a page of its own, so a list of menus takes longer than one button.
    test.setTimeout(30_000 + 1_500 * count);
    for (let at = 0; at < count; at += 1) {
      await openItem(page, id, { example });
      const opener = page.locator(openers).nth(at);
      if (!(await opener.evaluate(inReach))) continue;
      await tapAndSettle(opener);
      // What opens can lie over a link that was there before, so only the links it brings count.
      found.push(...(await linkHeights(page)).filter(({ name }) => !names.has(name)));
    }
    expect(found.filter(({ height }) => height < 44)).toEqual([]);
  });
}

// The walk above passes over what it does not see or takes for part of a sentence. These show what it sees.
test("a link that fills its list item is measured", async ({ page }) => {
  await openItem(page, "alert", { example: "error-summary" });
  expect((await linkHeights(page)).map(({ name }) => name)).toEqual([
    "Enter the client's email address",
    "Choose a due date after the invoice date",
  ]);
});

test("a link with words beside it is not measured", async ({ page }) => {
  await openItem(page, "hover-card", { example: "link-preview" });
  await expect(page.getByRole("link", { name: "release notes" })).toBeVisible();
  expect(await linkHeights(page)).toEqual([]);
});

test("a link behind a press is measured", async ({ page }) => {
  await openItem(page, "drawer", { example: "left-side" });
  expect(await linkHeights(page)).toEqual([]);
  await tapAndSettle(page.locator(openers));
  expect((await linkHeights(page)).map(({ name }) => name)).toEqual([
    "Projects",
    "Members",
    "Billing",
  ]);
});
