import { expect, test } from "@playwright/test";
import { drawnText, openItem } from "./helpers";

// Intent: the count of the people a group leaves out reads "+2" on an Arabic or Hebrew page too. A plus
// sign takes its side from the direction around it, so in the page's own it lands behind the number.
for (const direction of ["ltr", "rtl"])
  test(`the overflow count reads +2 on a ${direction} page`, async ({ page }) => {
    await openItem(page, "avatar");
    await page.evaluate((dir) => document.documentElement.setAttribute("dir", dir), direction);
    expect(await drawnText(page.locator('[data-slot="avatar-overflow"]'))).toBe("+2");
  });

// Intent: the approved portraits plan's repair. In a group NB, OH, PN and WM, the widest pair, stay
// whole at all five sizes: clear of the next avatar and its 2 px ring, and inside their own circle.
for (const direction of ["ltr", "rtl"])
  test(`initials in a group stay clear of the next avatar on a ${direction} page`, async ({
    page,
  }) => {
    await openItem(page, "avatar", { example: "initials-group" });
    await page.evaluate((dir) => document.documentElement.setAttribute("dir", dir), direction);
    const measured = await page.locator('[data-slot="avatar-group"]').evaluateAll((groups) =>
      groups.flatMap((group) =>
        [...group.querySelectorAll('[data-slot="avatar"]')].slice(0, 4).map((avatar) => {
          const initials = avatar.querySelector('[data-slot="avatar-fallback"]')!;
          const range = document.createRange();
          range.selectNodeContents(initials);
          const text = range.getBoundingClientRect();
          const own = avatar.getBoundingClientRect();
          const next = avatar.nextElementSibling!.getBoundingClientRect();
          const rtl = getComputedStyle(group).direction === "rtl";
          const past = rtl
            ? [next.right + 2 - text.left, text.right - own.right]
            : [text.right - (next.left - 2), own.left - text.left];
          return {
            who: `${group.getAttribute("data-size")} ${initials.textContent}`,
            covered: Math.round(Math.max(0, past[0]!) * 10) / 10,
            outside: Math.round(Math.max(0, past[1]!) * 10) / 10,
          };
        }),
      ),
    );
    expect(measured.map((m) => m.who)).toEqual(
      ["xs", "sm", "md", "lg", "xl"].flatMap((size) =>
        ["NB", "OH", "PN", "WM"].map((initials) => `${size} ${initials}`),
      ),
    );
    expect(measured.filter((m) => m.covered > 0 || m.outside > 0)).toEqual([]);
  });
