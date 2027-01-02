import { afterEach, describe, expect, it, vi } from "vitest";
import { takeOpenerSurface } from "../src/surface.js";

// Intent: the approved goal "menus, dialogs and tooltips that portal out take the surface of where they
// open", as docs/tokens.md states it under Glass.
const page = (html: string) => {
  document.body.innerHTML = html;
  return (id: string) => document.getElementById(id)!;
};
const surface = (el: HTMLElement) => el.getAttribute("data-surface");

afterEach(() => {
  document.body.innerHTML = "";
});

describe("takeOpenerSurface", () => {
  it("takes the surface of its own trigger, not of another open popup's", () => {
    const by = page(`
      <button aria-controls="menu" data-popup-open></button>
      <div data-surface="glass"><button aria-controls="other" data-popup-open></button></div>
      <div id="popup"><div id="menu"></div></div>
    `);
    takeOpenerSurface(by("popup"));
    expect(surface(by("popup"))).toBe(null);
  });

  it("reads the trigger of a tooltip from its description, with its strength", () => {
    const by = page(`
      <div data-surface="glass" data-glass="dense"><button aria-describedby="popup"></button></div>
      <div id="popup"></div>
    `);
    takeOpenerSurface(by("popup"));
    expect([surface(by("popup")), by("popup").getAttribute("data-glass")]).toEqual([
      "glass",
      "dense",
    ]);
  });

  it("stays solid in a glass container when its opener is solid by default", () => {
    const by = page(`
      <button aria-controls="popup"></button>
      <div data-surface="glass"><div id="popup"></div></div>
    `);
    takeOpenerSurface(by("popup"));
    expect(surface(by("popup"))).toBe("solid");
  });

  it("takes an anchor's surface before any trigger's, from an element, ref or virtual element", () => {
    const by = page(`
      <button aria-controls="a b c"></button>
      <div data-surface="glass"><i id="anchor"></i></div>
      <div id="a"></div><div id="b"></div><div id="c"></div>
    `);
    const anchor = by("anchor");
    takeOpenerSurface(by("a"), anchor);
    takeOpenerSurface(by("b"), { current: anchor });
    takeOpenerSurface(by("c"), () => ({ contextElement: anchor }));
    expect(["a", "b", "c"].map((id) => surface(by(id)))).toEqual(["glass", "glass", "glass"]);
  });

  it("takes what was pressed when state opened it, and keeps that while it closes", () => {
    const by = page(`
      <div data-surface="glass"><button id="pressed"></button></div>
      <button id="elsewhere"></button>
      <div id="popup"></div>
    `);
    by("pressed").focus();
    takeOpenerSurface(by("popup"));
    by("elsewhere").focus();
    takeOpenerSurface(by("popup"));
    expect(surface(by("popup"))).toBe("glass");
  });

  // Anything that goes on watching the page holds a popup after it is gone, and pages with no glass pay for it.
  it("leaves nothing watching the page, so a dismissed popup is let go", () => {
    const observe = vi.spyOn(MutationObserver.prototype, "observe");
    const by = page(`<button id="anchor"></button><div id="popup"></div>`);
    takeOpenerSurface(by("popup"), by("anchor"));
    expect(observe).not.toHaveBeenCalled();
    observe.mockRestore();
  });
});
