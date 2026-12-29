import type { ComponentType } from "react";
import { COVER_WIDTH } from "./size";

/**
 * What a cover leaves out: the focus ring, since it shows an item at rest, and a scrim, which would
 * paint the canvas as a grey block on the tile. The large shadows end 14 px below their box, so the
 * canvas never cuts one.
 */
const coverCss = `
  :root {
    --merino-focus-ring: 0 0 #0000 !important;
    --cover-shadow: 0 8px 14px -8px oklch(0.17 0.006 255 / 0.24), 0 1px 3px oklch(0.17 0.006 255 / 0.07);
    --merino-shadow-lg: var(--cover-shadow) !important;
    --merino-shadow-md: var(--cover-shadow) !important;
  }
  :root[data-theme="dark"] { --cover-shadow: 0 8px 14px -8px oklch(0 0 0 / 0.8); }
  [data-slot$="-backdrop"] { display: none; }
`;

/**
 * An item's cover scene on the 16:10 canvas its still is cut from: the shape of the tile's stage, so
 * the picture fills the tile. A width that is a multiple of 8 keeps the height a whole number. The
 * canvas sits in the middle of the window, so a popup finds room on every side.
 */
export function CoverCanvas({
  Scene,
  width = COVER_WIDTH,
}: {
  Scene: ComponentType;
  width?: number;
}) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg text-fg">
      <style>{coverCss}</style>
      <main
        data-testid="cover-canvas"
        className="flex shrink-0 items-center justify-center overflow-hidden"
        style={{ width, height: (width * 10) / 16 }}
      >
        <Scene />
      </main>
    </div>
  );
}
