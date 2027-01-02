import { expect, test, type Page } from "@playwright/test";
import { drawnViews, openItem, settled, tapAndSettle } from "./helpers";

// Intent: people open the demos and examples on a phone and copy their code, so every button and field
// they draw themselves gives a finger 44 px of height. The Button item brings that with it; a plain
// element has to ask for it. Some controls show only after a press, so each button and tick box of a view is pressed too.
test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

/** The height a finger has on each control on screen that the view draws itself, by the control's name. */
async function drawnHeights(page: Page): Promise<Array<{ name: string; height: number }>> {
  await settled(page);
  return page.evaluate(() => {
    if (!matchMedia("(pointer: coarse)").matches) throw new Error("the page has no touch screen");
    return [
      ...document.querySelectorAll<HTMLElement>("button, input, textarea, select, a[href]"),
    ].flatMap((control) => {
      // Every element of an item carries a data-slot. These parts come without a look: the view dresses them.
      const slot = control.dataset.slot;
      if (slot && !/-(?:trigger|close|control)$/.test(slot)) return [];
      if (control.closest("[inert], [aria-hidden='true']")) return [];
      if (!control.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return [];
      // A link counts once it is framed as a button is; a link in running text is as high as its line.
      if (control.matches("a") && parseFloat(getComputedStyle(control).borderTopWidth) === 0)
        return [];
      const label = (control as HTMLInputElement).labels?.[0];
      // A press anywhere on the label around a tick box ticks it.
      const target =
        control.matches("[type=checkbox], [type=radio]") && label?.contains(control)
          ? label
          : control;
      const name =
        control.ariaLabel || label?.textContent || control.textContent || control.tagName;
      return [{ name: name.trim(), height: target.getBoundingClientRect().height }];
    });
  });
}

const tooLow = (found: Array<{ name: string; height: number }>) =>
  found.filter(({ height }) => height < 44).map(({ name, height }) => `${name}: ${height} px`);

// A part that folds away or flies out stays on the page, inert, while it is closed. Checkbox and Switch
// keep a hidden tick box for their form, which no finger reaches.
const pressable = ":is(button, [type=checkbox]:not([aria-hidden='true'])):visible:not([inert] *)";

for (const { id, example } of drawnViews) {
  test(`${id}, ${example ?? "demo"}: the controls it draws are 44 px high on touch`, async ({
    page,
  }) => {
    await openItem(page, id, { example });
    const low = new Set(tooLow(await drawnHeights(page)));
    const buttons = await page.locator(pressable).count();
    // Each press loads the view anew, so a demo with 40 buttons takes half the usual limit on a quiet
    // computer and all of it on a busy one. The limit grows with the presses instead.
    test.setTimeout(test.info().timeout + buttons * 1_500);
    for (let at = 0; at < buttons; at += 1) {
      // A view that remembers a press, such as a closed banner, has to come back as it first was.
      await page.evaluate(() => localStorage.clear());
      await openItem(page, id, { example });
      const button = page.locator(pressable).nth(at);
      if (await button.isDisabled()) continue;
      await tapAndSettle(button);
      for (const control of tooLow(await drawnHeights(page))) low.add(control);
    }
    expect([...low]).toEqual([]);
  });
}

// The walk above passes over whatever it does not see. These views show it sees a control behind a press,
// and one behind more presses than it makes.
const behindPresses = [
  {
    id: "dialog",
    example: "form",
    press: ["Invite a teammate"],
    shown: ["Work email", "Cancel", "Send invite"],
  },
  {
    id: "tag",
    example: "filters",
    press: ["Remove Status: overdue", "Remove Client: Acme Studio", "Remove Amount over €1,000"],
    shown: ["Show the filters again"],
  },
];

for (const { id, example, press, shown } of behindPresses) {
  test(`${id}, ${example}: what ${press.length} press(es) bring up is 44 px high on touch`, async ({
    page,
  }) => {
    await openItem(page, id, { example });
    for (const name of press) await page.getByRole("button", { name }).tap();
    await expect
      .poll(async () => (await drawnHeights(page)).map(({ name }) => name))
      .toEqual(shown);
    expect(tooLow(await drawnHeights(page))).toEqual([]);
  });
}
