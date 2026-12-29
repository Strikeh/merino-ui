import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../contract/harness";
import { animatedProperties, reducedBranches } from "../../contract/motion";
import { Demo } from "./check-draw.demo";

const css = readFileSync(path.join(import.meta.dirname, "check-draw.css"), "utf8");

describe("behavior", () => {
  it("draws when saved and clears when undone, naming the result in text", async () => {
    render(<Demo />);
    const mark = document.querySelector("[data-merino-check]");
    expect(mark?.getAttribute("data-state")).toBe("off");
    expect(mark?.getAttribute("aria-hidden")).toBe("true");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(mark?.getAttribute("data-state")).toBe("on");
    expect(screen.getByText("Saved")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(mark?.getAttribute("data-state")).toBe("off");
  });

  it("builds the mark from the short stroke and the long stroke", () => {
    render(<Demo />);
    const parts = [...document.querySelectorAll("[data-merino-check] > [data-part]")];
    expect(parts.map((part) => part.getAttribute("data-part"))).toEqual(["short", "long"]);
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

  it("moves only opacity, scale", () => {
    expect(animatedProperties(css)).toEqual(["opacity", "scale"]);
  });
});
