import { describe, expect, it } from "vitest";
import { cn } from "../src/index.js";

describe("cn", () => {
  it("lets the last conflicting Tailwind utility win", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });

  it("drops falsy values and keeps conditional classes", () => {
    const hidden = false as boolean;
    expect(cn("a", hidden && "b", undefined, { c: true, d: false })).toBe("a c");
  });

  // Regression: the primary button lost its white label because text-ui-sm was read as a colour.
  it("keeps a token text colour next to a token text size, in either order", () => {
    expect(cn("text-accent-fg", "text-ui-sm")).toBe("text-accent-fg text-ui-sm");
    expect(cn("text-ui-sm", "text-accent-fg")).toBe("text-ui-sm text-accent-fg");
  });

  it("still lets a later token size or colour replace an earlier one", () => {
    expect(cn("text-ui-sm", "text-ui-lg")).toBe("text-ui-lg");
    expect(cn("text-fg", "text-accent-fg")).toBe("text-accent-fg");
  });

  it("separates token radius, shadow and leading from their raw look-alikes", () => {
    expect(cn("rounded-button", "rounded-full")).toBe("rounded-full");
    expect(cn("shadow-ui-md", "shadow-(--merino-button-shadow)")).toBe(
      "shadow-(--merino-button-shadow)",
    );
    expect(cn("text-ui-sm", "leading-ui-body")).toBe("text-ui-sm leading-ui-body");
  });
});
