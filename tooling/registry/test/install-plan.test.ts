import { describe, expect, it } from "vitest";
import { EVERYDAY_MOTION, missingSheetRule, plan } from "../src/install-test.js";
import { loadRegistry } from "../src/load.js";

const RECIPES = [
  "rise-in",
  "grow-from-trigger",
  "slide-from-edge",
  "fold-open",
  "list-enter-leave",
  "press",
  "check-draw",
  "error-nudge",
  "icon-swap",
  "busy-button",
  "number-tick",
  "text-swap",
  "skeleton-reveal",
  "sliding-indicator",
  "reorder-glide",
  "step-forward-back",
];

const realRegistry = new URL("../../../registry", import.meta.url).pathname;

// Intent (task goal): the install test adds the rise-in recipe to its Next.js and Vite apps.
describe("install test plan", () => {
  const { items } = loadRegistry(realRegistry);
  const options = { items, workDir: "/unused", shadcnBin: "/unused" };

  it("installs rise-in into both the Next.js and the Vite app", () => {
    const cases = plan({ ...options, only: ["rise-in"] }).filter((c) => c.mode === "namespaced");
    expect(cases.map((c) => [c.fixture, c.ids])).toEqual([
      ["next", ["rise-in"]],
      ["vite", ["rise-in"]],
    ]);
  });

  it("includes every motion recipe in the all-items case, one stylesheet each under motion/", () => {
    const recipes = items.filter((i) => RECIPES.includes(i.manifest.id));
    const all = plan(options).filter((c) => c.mode === "all");
    expect(all.map((c) => c.fixture)).toEqual(["next", "vite"]);
    for (const c of all)
      expect(c.ids).toEqual(expect.arrayContaining(recipes.map((i) => i.manifest.id)));
    const sheets = recipes.flatMap((i) =>
      i.manifest.files.filter((f) => f.path.endsWith(".css")).map((f) => f.target),
    );
    expect(EVERYDAY_MOTION).toEqual(RECIPES);
    expect(sheets.sort()).toEqual(
      RECIPES.map((id) => `components/merino-ui/motion/${id}.css`).sort(),
    );
  });
});

// Intent: the nightly check tests installing, so the install test accepts every motion sheet that did
// go through the bundler, and still refuses one that did not.
describe("missingSheetRule", () => {
  // Made-up sheets: this file is exported publicly, where no line of a Pro sheet may appear.
  const slots = "@keyframes sample-glow { from { opacity: 0.2 } }\n[data-glowing] td {}\n";
  const hooked = "[data-merino-sample] { animation: none }\n";

  it("takes a sheet's keyframes as its proof when it has no hook of its own", () => {
    expect(missingSheetRule(slots, "@keyframes sample-glow{0%{opacity:.2}}")).toBeNull();
    expect(missingSheetRule(slots, ".a{}")).toBe("holds no rule for @keyframes sample-glow");
  });

  it("asks for the hook of a sheet that has one", () => {
    expect(missingSheetRule(hooked, "[data-merino-sample]{animation:none}")).toBeNull();
    expect(missingSheetRule(hooked, ".a{}")).toBe("holds no rule for [data-merino-sample");
  });

  it("refuses a sheet that offers no proof at all", () => {
    expect(missingSheetRule("[data-glowing] td {}", "[data-glowing] td{}")).toBe(
      "cannot be checked: the sheet has no hook and no keyframes",
    );
  });
});
