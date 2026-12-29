import type { Page } from "@playwright/test";

/**
 * What a mouse shows over each button, link and menu row drawn on the open page, where that is not
 * what it should be: the pointing hand, or anything else while the control is disabled. Each entry
 * names the control and its cursor, as "button Copy theme: default".
 */
export async function wrongCursors(page: Page): Promise<{ seen: number; wrong: string[] }> {
  return page.evaluate(() => {
    // Two buttons say more than "press me": a click starts editing the text, or opens an explanation.
    const own: Record<string, string> = {
      "inline-edit-display": "text",
      "stat-definition": "help",
    };
    const controls = [
      ...document.querySelectorAll<HTMLElement>(
        'button, a[href], summary, [role="button"], [role="link"], [role^="menuitem"]',
      ),
    ].filter((element) => element.getClientRects().length > 0);
    const wrong = controls.flatMap((element) => {
      const { cursor } = getComputedStyle(element);
      const disabled = element.matches(':disabled, [data-disabled], [aria-disabled="true"]');
      const right = disabled
        ? cursor !== "pointer"
        : cursor === (own[element.dataset["slot"] ?? ""] ?? "pointer") ||
          // A button that covers a surface dragged by hand may keep that surface's open hand.
          (cursor === "grab" &&
            element.closest("[data-merino-glide], [data-merino-drag]") !== null);
      const name = element.getAttribute("aria-label") ?? element.textContent.trim().slice(0, 40);
      const kind = `${disabled ? "disabled " : ""}${element.dataset["slot"] ?? element.localName}`;
      return right ? [] : [`${kind} ${name}: ${cursor}`];
    });
    return { seen: controls.length, wrong: [...new Set(wrong)] };
  });
}
