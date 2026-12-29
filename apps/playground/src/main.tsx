import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app";
import { items } from "./items";
import "./styles.css";

// The playground frames itself only as the Phone preview (app.tsx); styles.css hides that frame's scrollbars.
document.documentElement.toggleAttribute("data-on-device", window.frameElement !== null);

// A demo may measure its text once, when it mounts. Measured in the fallback font, that value is wrong
// as soon as the real font arrives, and a test picture then depends on which came first.
void document.fonts.load('1rem "Instrument Sans Variable"').finally(() =>
  createRoot(document.getElementById("root") as HTMLElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
);

// End-to-end specs read each demo's probe and keyboard path from here instead of importing React code.
(window as unknown as { __merino: unknown }).__merino = {
  items: items.map(({ id, themeProbe, keyboardPath }) => ({ id, themeProbe, keyboardPath })),
};
