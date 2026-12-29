import { readFileSync } from "node:fs";
import { compile } from "@tailwindcss/node";
import { describe, expect, it } from "vitest";

const mapping = readFileSync(
  new URL(
    "../../../registry/foundation/merino-ui-foundation/merino-ui-tailwind.css",
    import.meta.url,
  ),
  "utf8",
);

async function utilities(...candidates: string[]): Promise<string> {
  const compiler = await compile(
    `@layer theme, base, components, utilities;\n@import "tailwindcss/theme.css" layer(theme);\n@import "tailwindcss/utilities.css" layer(utilities);\n${mapping}`,
    { base: new URL("..", import.meta.url).pathname, onDependency: () => undefined },
  );
  return compiler.build(candidates);
}

describe("Tailwind v4 mapping (utilities read the tokens through @theme inline)", () => {
  it("generates the token utilities with the variable, not a copied value", async () => {
    const css = await utilities(
      "bg-surface",
      "text-fg-muted",
      "border-border",
      "rounded-card",
      "shadow-ui-md",
      "font-ui",
      "bg-accent/20",
    );
    expect(css).toMatch(/\.bg-surface\s*{\s*background-color: var\(--merino-surface\)/);
    expect(css).toMatch(/\.text-fg-muted\s*{\s*color: var\(--merino-fg-muted\)/);
    expect(css).toMatch(/\.rounded-card\s*{\s*border-radius: var\(--merino-radius-card\)/);
    expect(css).toContain("var(--merino-shadow-md)");
    expect(css).toMatch(/\.font-ui\s*{\s*font-family: var\(--merino-font-sans\)/);
    expect(css).toContain("color-mix(in oklab, var(--merino-accent)");
  });

  it("leaves Tailwind's own scales alone", async () => {
    const css = await utilities("rounded-lg", "text-sm");
    expect(css).toContain("var(--radius-lg)");
    expect(css).toContain("var(--text-sm)");
  });
});
