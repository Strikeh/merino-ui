import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../contract/harness";
import { animatedProperties, reducedBranches } from "../../contract/motion";
import { Demo } from "./slide-from-edge.demo";

const css = readFileSync(path.join(import.meta.dirname, "slide-from-edge.css"), "utf8");

describe("behavior", () => {
  it("starts closed and inert and opens when the trigger is pressed", async () => {
    render(<Demo />);
    const panel = document.querySelector("[data-merino-slide]");
    expect(panel?.getAttribute("data-state")).toBe("closed");
    expect(panel?.hasAttribute("inert")).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: "Open panel" }));
    expect(panel?.getAttribute("data-state")).toBe("open");
    expect(panel?.hasAttribute("inert")).toBe(false);
  });

  it("slides from the edge the caller picks", async () => {
    render(<Demo />);
    const panel = document.querySelector("[data-merino-slide]");
    expect(panel?.getAttribute("data-edge")).toBe("right");
    await userEvent.click(screen.getByRole("button", { name: "bottom" }));
    expect(panel?.getAttribute("data-edge")).toBe("bottom");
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

  it("moves only opacity, transform", () => {
    expect(animatedProperties(css)).toEqual(["opacity", "transform"]);
  });
});
