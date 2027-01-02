import type { Page } from "@playwright/test";

// A button never takes a text cursor, and pressing the hundreds of kinds the start page draws would
// take most of a test's time limit.
const CONTROLS =
  ':is(summary, kbd, [role="button"], [role="radio"], [role="checkbox"], [role="switch"], [role="tab"], [role="option"], [role^="menuitem"]):not(button)';

/**
 * Presses one of every kind of choice, switch, menu row, folding heading and key cap drawn on the open
 * page with the mouse, and lists the ones the press put a text cursor in. The browser places that
 * cursor whether or not it draws it, and draws it only with caret browsing on. Each entry names the
 * control, as "radio Red". No press reaches the page's own code, so a pressed control does nothing.
 * Leaves out a control that says it is `select-text`.
 */
export async function textCursors(page: Page): Promise<{ pressed: string[]; taken: string[] }> {
  const kinds = await page.evaluateHandle((controls) => {
    for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "click"])
      window.addEventListener(
        type,
        (event) => {
          event.stopImmediatePropagation();
          // Cancelling an earlier event would also cancel the cursor this looks for.
          if (type === "click") event.preventDefault();
        },
        { capture: true },
      );
    const first = new Map<string, Element>();
    for (const control of document.querySelectorAll(controls)) {
      const looks = [
        control.localName,
        ...["role", "data-slot", "class"].map((name) => control.getAttribute(name)),
      ];
      if (first.has(looks.join("|"))) continue;
      // The mark of a sentence that can be pressed inside running text, whose words people copy.
      if (getComputedStyle(control).userSelect === "text") continue;
      control.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
      const box = control.getBoundingClientRect();
      // Something drawn over it, or the edge of a pane it lies past, would take the press.
      if (
        control.contains(
          document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2),
        )
      )
        first.set(looks.join("|"), control);
    }
    return [...first.values()];
  }, CONTROLS);
  const pressed: string[] = [];
  const taken: string[] = [];
  const total = await kinds.evaluate((all) => all.length);
  for (let next = 0; next < total; next++) {
    const control = await kinds.evaluateHandle((all, at) => all[at]!, next);
    const { x, y, name } = await control.evaluate((element) => {
      getSelection()!.removeAllRanges();
      element.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
      const box = element.getBoundingClientRect();
      const says =
        element.getAttribute("aria-label") ||
        element.textContent.trim().slice(0, 40) ||
        element.getAttribute("data-slot");
      return {
        x: box.left + box.width / 2,
        y: box.top + box.height / 2,
        name: `${element.getAttribute("role") ?? element.localName} ${says}`,
      };
    });
    await page.mouse.move(x, y);
    await page.mouse.down();
    if (await control.evaluate((element) => element.contains(getSelection()!.anchorNode)))
      taken.push(name);
    await page.mouse.up();
    pressed.push(name);
  }
  return { pressed, taken };
}
