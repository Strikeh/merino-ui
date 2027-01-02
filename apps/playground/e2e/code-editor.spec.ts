import { expect, test, type Locator, type Page } from "@playwright/test";
import { openItem } from "./helpers";

// What only a browser can answer about Code editor: whether the coloured copy lies under the text box,
// and whether the browser's own undo takes each of the editor's edits back in one step.

const editor = (page: Page, index = 0) => page.locator('[data-slot="code-editor"]').nth(index);
const text = (root: Locator) => root.locator("textarea");

/**
 * Presses 1.5 px to each side of the middle of a character, as the copy draws it, and reads where the
 * text box puts its caret. Both presses land right only if its own, unseen text lies in the same place.
 */
async function offsets(root: Locator, line: number, column: number) {
  const box = await root.evaluate(
    (element, [row, at]) => {
      const div = element.querySelectorAll('[data-slot="code-editor-lines"] > div')[row!]!;
      div.scrollIntoView({ block: "center", inline: "nearest" });
      const walk = document.createTreeWalker(div, NodeFilter.SHOW_TEXT);
      let left = at!;
      let node = walk.nextNode() as Text;
      while (left >= node.length) {
        left -= node.length;
        node = walk.nextNode() as Text;
      }
      const range = document.createRange();
      range.setStart(node, left);
      range.setEnd(node, left + 1);
      const rect = range.getBoundingClientRect();
      const code = element.querySelector("textarea")!.value.split("\n");
      const start = code.slice(0, row).reduce((sum, one) => sum + one.length + 1, 0);
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, offset: start + at! };
    },
    [line, column],
  );
  const found: number[] = [];
  for (const shift of [-1.5, 1.5]) {
    await root.page().mouse.click(box.x + shift, box.y);
    found.push(await text(root).evaluate((area: HTMLTextAreaElement) => area.selectionStart));
  }
  return { found, expected: [box.offset, box.offset + 1] };
}

async function aligned(root: Locator) {
  const code = (await text(root).inputValue()).split("\n");
  const longest = code.reduce((best, line, i) => (line.length > code[best]!.length ? i : best), 0);
  for (const line of [0, longest, code.length - 1]) {
    const length = code[line]!.length;
    for (const column of [1, Math.floor(length / 2), length - 1].filter((c) => c >= 0)) {
      if (column >= length) continue;
      const { found, expected } = await offsets(root, line, column);
      expect(found, `line ${line + 1}, column ${column}`).toEqual(expected);
    }
  }
  const heights = await root.evaluate((element) => [
    element.querySelector<HTMLElement>('[data-slot="code-editor-lines"]')!.offsetHeight,
    element.querySelector("textarea")!.scrollHeight,
  ]);
  expect(heights[1]).toBe(heights[0]);
}

test.describe("code editor", () => {
  // Plan, done means: text and colours stay within 1 px, also with wrap and at phone size.
  test("lays the colours under the text, wrapped and at phone width", async ({ page }) => {
    await openItem(page, "code-editor");
    await aligned(editor(page, 0));
    await aligned(editor(page, 1));
    await page.setViewportSize({ width: 360, height: 800 });
    await openItem(page, "code-editor", { example: "release-note" });
    await aligned(editor(page));
  });

  // Plan, done means: one undo per step.
  test("takes each step back with one undo", async ({ page }) => {
    await openItem(page, "code-editor");
    const area = text(editor(page));
    const original = await area.inputValue();
    const value = () => area.inputValue();

    await area.click({ position: { x: 200, y: 8 } });
    await area.press("Home");
    await area.press("Tab");
    expect(await value()).toBe(`  ${original}`);
    await area.press("ControlOrMeta+z");
    expect(await value()).toBe(original);

    await area.press("ControlOrMeta+/");
    expect(await value()).toBe(`// ${original}`);
    await area.press("ControlOrMeta+z");
    expect(await value()).toBe(original);

    await editor(page).getByRole("button", { name: "Domain, to fill in" }).click();
    await page.keyboard.type("example.com");
    await editor(page).getByRole("button", { name: "API key, to fill in" }).click();
    await expect.poll(value).toContain("support@example.com");
    await area.press("ControlOrMeta+z");
    // Only the line the editor filled goes back; what was typed stays.
    await expect.poll(value).toContain("support@YOUR_DOMAIN");
    expect(await value()).toContain("invoices@example.com");
    await expect(editor(page).getByText("0 of 2 filled in")).toBeVisible();
  });

  // Plan: Tab goes on until someone types or clicks, then indents; Escape then Tab leaves.
  test("never traps the keyboard", async ({ page }) => {
    await openItem(page, "code-editor", { example: "release-note" });
    const area = text(editor(page));
    const original = await area.inputValue();
    const save = page.getByRole("button", { name: "Save note" });
    await editor(page).getByRole("button", { name: "Copy" }).focus();
    await page.keyboard.press("Tab");
    await expect(area).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(save).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(area).toBeFocused();
    await page.keyboard.type("x");
    await page.keyboard.press("Tab");
    await expect(area).toBeFocused();
    await page.keyboard.press("Escape");
    await page.keyboard.press("Tab");
    await expect(save).toBeFocused();
    expect((await area.inputValue()).length).toBeGreaterThan(original.length);
  });

  test("keeps a filled place's colour copy in step with the text", async ({ page }) => {
    await openItem(page, "code-editor");
    const root = editor(page);
    await root.getByRole("button", { name: "API key, to fill in" }).click();
    await page.keyboard.type("north-4821");
    await page.keyboard.press("Tab");
    await page.keyboard.type("example.com");
    await page.keyboard.press("Tab");
    await expect(root.getByText("All filled in")).toBeVisible();
    await expect
      .poll(() =>
        root.evaluate((element) =>
          [...element.querySelectorAll('[data-slot="code-editor-lines"] > div')]
            .map((row) => row.textContent)
            .join("\n"),
        ),
      )
      .toBe(await text(root).inputValue());
  });
});
