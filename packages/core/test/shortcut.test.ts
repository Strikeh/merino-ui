import { runInNewContext } from "node:vm";
import { afterEach, describe, expect, it } from "vitest";
import { ariaKeyShortcuts, platformScript, shortcutKeys } from "../src/index.js";

// Intent: the ask for Mac shortcuts beside the Windows ones, wherever Merino UI shows a shortcut.
describe("shortcutKeys", () => {
  it.each([
    ["Mod K", ["Mod", "K"]],
    ["Mod+Shift+P", ["Mod", "Shift", "P"]],
    [" G  D ", ["G", "D"]],
    ["Mod +", ["Mod", "+"]],
    ["Mod++", ["Mod", "+"]],
    ["Mod+/", ["Mod", "/"]],
    ["+", ["+"]],
  ])("reads %j", (shortcut, keys) => {
    expect(shortcutKeys(shortcut)).toEqual(keys);
  });
});

describe("ariaKeyShortcuts", () => {
  it.each([
    ["Mod K", "Control+K Meta+K"],
    ["Mod Shift P", "Control+Shift+P Meta+Shift+P"],
    ["Ctrl K", "Control+K"],
    ["Option F", "Alt+F"],
    ["/", "/"],
  ])("writes %j with the key names ARIA takes", (shortcut, value) => {
    expect(ariaKeyShortcuts(shortcut)).toBe(value);
  });
});

// Intent: no flash of the wrong keys on a page a server renders.
describe("platformScript", () => {
  const html = document.documentElement;
  const runOn = (platform: string) => {
    runInNewContext(platformScript, { document, navigator: { platform, userAgent: "" } });
    return html.dataset["platform"];
  };
  afterEach(() => {
    delete html.dataset["platform"];
  });

  it("marks a Mac and leaves other devices unmarked", () => {
    expect(runOn("Win32")).toBeUndefined();
    expect(runOn("MacIntel")).toBe("mac");
  });

  it("keeps the platform the server set", () => {
    html.dataset["platform"] = "windows";
    expect(runOn("MacIntel")).toBe("windows");
  });
});
