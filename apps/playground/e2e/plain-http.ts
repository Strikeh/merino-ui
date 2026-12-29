import type { BrowserContext, Page } from "@playwright/test";

/**
 * An address the browser does not trust as it does localhost. A documentation address (RFC 5737), not a
 * name: Vite's preview server refuses a host name it was not told about.
 */
const HOST = "192.0.2.1";

/** For `test.use`, so that address leads to this computer. */
export const plainHttp = {
  launchOptions: { args: [`--host-resolver-rules=MAP ${HOST} 127.0.0.1`] },
};

/** The app's plain http address, as the shared builds have: no secure context, so no navigator.clipboard. */
export const plainOrigin = (baseURL: string) => `http://${HOST}:${new URL(baseURL).port}`;

/** Reads the clipboard for `page`: only a secure page may, so a second one on localhost does. */
export async function clipboardReader(context: BrowserContext, page: Page, baseURL: string) {
  await context.grantPermissions(["clipboard-read"], { origin: baseURL });
  const reader = await context.newPage();
  // Answered here, so neither app needs a page for it.
  await reader.route("**/*", (route) => route.fulfill({ contentType: "text/html", body: "" }));
  await reader.goto(baseURL);
  await page.bringToFront();
  return async () => {
    await reader.bringToFront();
    const text = await reader.evaluate(() => navigator.clipboard.readText());
    await page.bringToFront();
    return text;
  };
}
