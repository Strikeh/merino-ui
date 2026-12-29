import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { cn } from "../src/index.js";

// Intent: cn must know every token utility the foundation maps, or a token class silently
// fails to override (or removes) a neighbour. The names come from the foundation's own CSS.
// vitest runs with the package as working directory
const css = readFileSync(
  resolve(process.cwd(), "../../registry/foundation/merino-ui-foundation/merino-ui-tailwind.css"),
  "utf8",
);

// Each namespace's utility prefix and a stock utility of the same group the token must replace.
const groups: Record<string, { prefix: string; stock: string }> = {
  text: { prefix: "text", stock: "text-sm" },
  shadow: { prefix: "shadow", stock: "shadow-sm" },
  radius: { prefix: "rounded", stock: "rounded-md" },
  leading: { prefix: "leading", stock: "leading-6" },
  tracking: { prefix: "tracking", stock: "tracking-wide" },
  ease: { prefix: "ease", stock: "ease-in" },
  font: { prefix: "font", stock: "font-sans" },
};

describe("cn token groups", () => {
  for (const [namespace, { prefix, stock }] of Object.entries(groups)) {
    const names = [...css.matchAll(new RegExp(`--${namespace}-([a-z0-9-]+):`, "g"))].map(
      (m) => m[1],
    );

    it(`knows every --${namespace}-* token the foundation maps`, () => {
      expect(names.length).toBeGreaterThan(0);
      for (const name of names) {
        const token = `${prefix}-${name}`;
        expect(cn(stock, token), token).toBe(token);
      }
    });
  }
});
