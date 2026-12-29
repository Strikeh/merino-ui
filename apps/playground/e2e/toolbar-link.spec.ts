import { expect, test, type Page } from "@playwright/test";
import { openItem } from "./helpers";

// Intent: a toolbar link of more than one word stays on one line, like the buttons and toggles beside
// it, when the toolbar has less room than its items need. Only a browser lays this out.

/** Gives the toolbar that holds the link `room` pixels and reads how the link and the toolbar lie. */
const readSqueezed = (page: Page, squeeze: "scroll container" | "own width", room: number) =>
  page.evaluate(
    ({ squeeze, room }) => {
      const link = document.querySelector<HTMLElement>('[data-slot="toolbar-link"]')!;
      const toolbar = link.closest<HTMLElement>('[data-slot="toolbar"]')!;
      const holder = toolbar.parentElement!;
      const squeezed = squeeze === "own width" ? toolbar : holder;
      squeezed.style.width = `${room}px`;
      if (squeezed === holder) holder.style.overflowX = "auto";

      const label = document.createRange();
      label.selectNodeContents(link);
      const text = label.getBoundingClientRect();
      const box = link.getBoundingClientRect();
      return {
        label: link.textContent,
        lines: label.getClientRects().length,
        labelInsideLink:
          text.left >= box.left &&
          text.right <= box.right &&
          text.top >= box.top &&
          text.bottom <= box.bottom,
        itemsPastToolbar: toolbar.scrollWidth - toolbar.clientWidth,
      };
    },
    { squeeze, room },
  );

for (const room of [80, 160, 200]) {
  test(`in a ${room} px scroll container the link stays on one line and the toolbar as wide as its items`, async ({
    page,
  }) => {
    await openItem(page, "toolbar");
    expect(await readSqueezed(page, "scroll container", room)).toEqual({
      label: "Style guide",
      lines: 1,
      labelInsideLink: true,
      itemsPastToolbar: 0,
    });
  });

  test(`in a toolbar held to ${room} px the link stays on one line`, async ({ page }) => {
    await openItem(page, "toolbar");
    expect(await readSqueezed(page, "own width", room)).toMatchObject({
      label: "Style guide",
      lines: 1,
      labelInsideLink: true,
    });
  });
}
