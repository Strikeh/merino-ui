import { expect, test, type Locator } from "@playwright/test";
import { accents, itemIds, openItem } from "./helpers";

// `toBeEmpty` counts text alone, and a demo may draw every word it shows, as a store's badge does.
const expectDrawn = (place: Locator) => expect(place.locator(":visible")).not.toHaveCount(0);

// The start page is where the whole set is reviewed at once, so it renders every demo, not a list.
test("start page renders every item's demo and links to its own view", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  await page.goto("/?theme=dark");
  for (const id of itemIds) {
    await expectDrawn(page.getByTestId(`gallery-${id}`));
    await expect(page.getByRole("link", { name: id, exact: true })).toHaveAttribute(
      "href",
      `?item=${id}&theme=dark`,
    );
  }
  expect(errors).toEqual([]);
});

// Intent (docs/contract.md, Adding a component): the panel sets the switches the foundation reads.
test("toolbar switches theme, accent, radius, density and motion on the page", async ({ page }) => {
  await page.goto("/?item=button");
  const primary = page.locator('[data-slot="button"][data-variant="primary"][data-size="md"]');
  const height = () =>
    primary.first().evaluate((element) => element.getBoundingClientRect().height);
  const compactHeight = await height();
  await page.getByRole("combobox", { name: /^Theme/ }).selectOption("dark");
  await page.getByRole("combobox", { name: /^Accent/ }).selectOption("rose");
  await page.getByRole("combobox", { name: /^Radius/ }).selectOption("0");
  await page.getByRole("combobox", { name: /^Density/ }).selectOption("comfortable");
  await page.getByRole("combobox", { name: /^Motion(?! feel)/ }).selectOption("reduced");
  await page.getByRole("combobox", { name: /^Motion feel/ }).selectOption("crisp");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(root).toHaveAttribute("data-accent", "rose");
  await expect(root).toHaveAttribute("data-radius", "0");
  await expect(root).toHaveAttribute("data-density", "comfortable");
  await expect(root).toHaveAttribute("data-motion", "reduced");
  await expect(root).toHaveAttribute("data-motion-feel", "crisp");
  await expect(primary.first()).toHaveCSS("border-top-left-radius", "0px");
  await expect.poll(height).toBeGreaterThan(compactHeight);
});

// Intent (docs/contract.md, Tokens only): a theme, dark mode and every accent apply to every item.
for (const id of itemIds) {
  test(`${id} renders in both themes and every accent without errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    for (const theme of ["light", "dark"]) {
      await openItem(page, id, { theme });
      await expectDrawn(page.getByTestId("stage"));
    }
    await page.goto(`/?item=${id}&view=accents&bare=1`);
    for (const accent of accents) await expect(page.getByTestId(`accent-${accent}`)).toBeVisible();
    expect(errors).toEqual([]);
  });
}

// Studio's panel must describe the switches the foundation reads (docs/tokens.md), not its own state.
test("Your theme lists the real switches and Copy theme writes the non-default ones", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/?item=button");
  await expect(page.getByTestId("theme-snippet")).toHaveText("<html>");
  await page.getByRole("combobox", { name: /^Theme/ }).selectOption("dark");
  await page.getByRole("combobox", { name: /^Accent/ }).selectOption("rose");
  await page.getByRole("combobox", { name: /^Radius/ }).selectOption("12");
  await page.getByRole("combobox", { name: /^Density/ }).selectOption("standard");
  await page.getByRole("combobox", { name: /^Motion(?! feel)/ }).selectOption("full");
  await page.getByRole("combobox", { name: /^Motion feel/ }).selectOption("lively");
  const expected =
    '<html data-theme="dark" data-accent="rose" data-radius="12" data-density="standard" data-motion="full" data-motion-feel="lively">';
  await expect(page.getByTestId("theme-snippet")).toHaveText(expected);
  await page.getByRole("button", { name: "Copy theme" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
});

// Intent (docs/contract.md, Adding a component): the item list has a filter, and a name opens its item.
test("item list filters by name and opens the item on the canvas", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox", { name: "Filter items" }).fill("text");
  await expect(page.getByRole("navigation", { name: "Items" }).getByRole("button")).toHaveText([
    "context-menu",
    "text-field",
    "textarea",
    "text-swap",
  ]);
  await page
    .getByRole("navigation", { name: "Items" })
    .getByRole("button", { name: "text-field", exact: true })
    .click();
  await expect(page).toHaveURL(/\?item=text-field$/);
  await expect(page.locator('[data-slot="text-field"]').first()).toBeVisible();
});

// Intent (docs/contract.md, Adding a component): the canvas shows an item at phone width, in the panel's look.
test("phone width renders the item in a 390 px frame that follows the panel", async ({ page }) => {
  await page.goto("/?item=button&width=phone&theme=dark");
  const frame = page.frameLocator('iframe[title^="Phone preview"]');
  await expect(frame.locator('[data-slot="button"]').first()).toBeVisible();
  expect(await page.locator("iframe").evaluate((el) => el.getBoundingClientRect().width)).toBe(390);
  await expect(frame.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("combobox", { name: /^Accent/ }).selectOption("rose");
  await expect(frame.locator("html")).toHaveAttribute("data-accent", "rose");
  await page.getByRole("button", { name: "Desktop" }).click();
  await expect(page.getByTestId("stage")).toBeVisible();
});

// Intent: the request that the mobile previews show no scrollbars either.
test("the phone frame draws no scrollbar and still scrolls by wheel and keyboard", async ({
  playwright,
  baseURL,
}) => {
  // Playwright starts headless Chromium with every scrollbar hidden; without that flag it draws them,
  // as a Windows or Linux browser does. Launch options are per worker, so this test starts a browser
  // of its own.
  const browser = await playwright.chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
  const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 } });
  await page.goto("/?item=on-this-page&width=phone");
  const root = page.frameLocator('iframe[title^="Phone preview"]').locator("html");
  const link = root.getByRole("link").first();
  const top = () => root.evaluate((el) => el.scrollTop);
  await expect(link).toBeVisible();
  expect(await root.evaluate((el) => window.innerWidth - el.clientWidth)).toBe(0);
  expect(await root.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeGreaterThan(0);
  await page.locator("iframe").hover();
  await page.mouse.wheel(0, 200);
  await expect.poll(top).toBeGreaterThan(0);
  await root.evaluate((el) => el.scrollTo(0, 0));
  await link.focus();
  await page.keyboard.press("End");
  await expect.poll(top).toBeGreaterThan(0);
  await browser.close();
});
