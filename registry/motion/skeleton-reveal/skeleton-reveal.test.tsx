import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../contract/harness";
import { animatedProperties, reducedBranches } from "../../contract/motion";
import { Demo } from "./skeleton-reveal.demo";

const css = readFileSync(path.join(import.meta.dirname, "skeleton-reveal.css"), "utf8");

describe("behavior", () => {
  it("starts loading with the content inert and busy, then reveals it", async () => {
    render(<Demo />);
    const region = screen.getByLabelText("Profile");
    expect(region.getAttribute("data-state")).toBe("loading");
    expect(region.getAttribute("aria-busy")).toBe("true");
    expect(region.querySelector('[data-part="content"]')?.hasAttribute("inert")).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: "Finish loading" }));
    expect(region.getAttribute("data-state")).toBe("ready");
    expect(region.getAttribute("aria-busy")).toBe("false");
    expect(region.querySelector('[data-part="content"]')?.hasAttribute("inert")).toBe(false);
  });

  it("hides the placeholder layer from assistive technology", () => {
    render(<Demo />);
    expect(document.querySelector('[data-part="placeholder"]')?.getAttribute("aria-hidden")).toBe(
      "true",
    );
  });

  it("renders the demo without axe violations", async () => {
    const { container } = render(<Demo />);
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("reduced motion", () => {
  it("has a branch for the system setting and one for data-motion=reduced", () => {
    expect(reducedBranches(css)).toEqual({ systemSetting: true, attribute: true });
  });

  it("moves only filter, opacity, transform", () => {
    expect(animatedProperties(css)).toEqual(["filter", "opacity", "transform"]);
  });
});
