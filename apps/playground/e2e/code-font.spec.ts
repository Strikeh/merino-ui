import { expect, test } from "@playwright/test";
import { codeViews, openItem } from "./helpers";

// Intent: "Colour, radius, height, shadow and type come from the foundation" (docs/contract.md, Tokens only).
// Tailwind's base style gives code, kbd, pre and samp a font of their own, also inside a part that has the
// theme's. The theme gets a font no computer has, so what is installed cannot hide a text that misses it.
for (const { id, example } of codeViews)
  test(`${id}, ${example ?? "demo"}: monospaced text is in the theme's font`, async ({ page }) => {
    await openItem(page, id, { example, open: true });
    const others = await page.evaluate(() => {
      document.documentElement.style.setProperty("--merino-font-mono", '"Theme Code", monospace');
      const strays: string[] = [];
      const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let node = texts.nextNode(); node; node = texts.nextNode()) {
        const { fontFamily } = getComputedStyle(node.parentElement!);
        if (/mono/i.test(fontFamily) && !fontFamily.startsWith('"Theme Code"'))
          strays.push(node.textContent!.trim());
      }
      return strays.filter(Boolean);
    });
    expect(others).toEqual([]);
  });
