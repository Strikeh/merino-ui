import { expect, test } from "@playwright/test";
import { settled } from "./helpers";

// Intent: the part's Locked example: "A disabled switch shows whether the setting is off or on."
for (const theme of ["light", "dark"])
  test(`a disabled switch that is on keeps its thumb apart from its track, ${theme} glass`, async ({
    page,
  }) => {
    await page.goto(`/?item=switch&bare=1&motion=reduced&surface=glass&theme=${theme}&pane=1`);
    await page.waitForSelector("html[data-ready]");
    await settled(page);
    const on = page.getByRole("switch", { name: "Billing alerts" });
    const shot = await on.screenshot({ animations: "disabled" });
    const ratio = await page.evaluate(
      async (png) => {
        const bitmap = await createImageBitmap(await (await fetch(png)).blob());
        const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d")!;
        context.drawImage(bitmap, 0, 0);
        const luminance = (x: number) =>
          [...context.getImageData(x, bitmap.height >> 1, 1, 1).data.slice(0, 3)]
            .map((v) => v / 255)
            .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
            .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
        // On, the thumb stands a half height in from the right end, and the bare track as far from the left.
        const half = bitmap.height >> 1;
        const [thumb, track] = [luminance(bitmap.width - half), luminance(half)];
        return (Math.max(thumb, track) + 0.05) / (Math.min(thumb, track) + 0.05);
      },
      `data:image/png;base64,${shot.toString("base64")}`,
    );
    expect(ratio).toBeGreaterThanOrEqual(1.5);
  });
