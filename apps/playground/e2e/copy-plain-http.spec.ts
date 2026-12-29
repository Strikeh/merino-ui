import { expect, test } from "@playwright/test";
import { clipboardReader, plainHttp, plainOrigin } from "./plain-http";

test.use(plainHttp);

// Intent (bug fix): the shared playground is served over plain http, where a browser has no
// navigator.clipboard. Copy theme threw there, copied nothing and kept its label.
test("Copy theme copies the theme's html tag over plain http, by mouse and by keyboard", async ({
  page,
  context,
  baseURL,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const clipboard = await clipboardReader(context, page, baseURL!);
  await page.goto(`${plainOrigin(baseURL!)}/?item=button&theme=dark&accent=rose&radius=12`);
  expect(await page.evaluate(() => "clipboard" in navigator)).toBe(false);

  await page.getByRole("button", { name: "Copy theme" }).click();
  const copied = page.getByRole("button", { name: "Copied" });
  await expect(copied).toBeFocused();
  expect(await clipboard()).toBe('<html data-theme="dark" data-accent="rose" data-radius="12">');

  await page.getByRole("combobox", { name: /^Accent/ }).selectOption("jade");
  await page.getByRole("button", { name: "Copy theme" }).press("Enter");
  await expect(copied).toBeFocused();
  expect(await clipboard()).toBe('<html data-theme="dark" data-accent="jade" data-radius="12">');
  expect(errors).toEqual([]);
});
