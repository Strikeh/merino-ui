import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../contract/harness";
import { animatedProperties, reducedBranches } from "../../contract/motion";
import { Demo } from "./icon-swap.demo";

const css = readFileSync(path.join(import.meta.dirname, "icon-swap.css"), "utf8");

describe("behavior", () => {
  it("shows the first icon and swaps state with the accessible name", async () => {
    render(<Demo />);
    const wrapper = document.querySelector("[data-merino-icon-swap]");
    expect(wrapper?.getAttribute("data-state")).toBe("a");
    await userEvent.click(screen.getByRole("button", { name: "Copy link" }));
    expect(wrapper?.getAttribute("data-state")).toBe("b");
    expect(screen.getByRole("button", { name: "Copied" })).toBeTruthy();
  });

  it("hides both icons from assistive technology", () => {
    render(<Demo />);
    expect(document.querySelector("[data-merino-icon-swap]")?.getAttribute("aria-hidden")).toBe(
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

  it("moves only filter, opacity, scale", () => {
    expect(animatedProperties(css)).toEqual(["filter", "opacity", "scale"]);
  });
});
