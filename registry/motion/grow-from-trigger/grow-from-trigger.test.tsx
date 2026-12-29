import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../contract/harness";
import { animatedProperties, reducedBranches } from "../../contract/motion";
import { Demo } from "./grow-from-trigger.demo";

const css = readFileSync(path.join(import.meta.dirname, "grow-from-trigger.css"), "utf8");

describe("behavior", () => {
  it("starts closed and inert, and opens from the trigger", async () => {
    render(<Demo />);
    const surface = document.querySelector("[data-merino-grow]");
    expect(surface?.getAttribute("data-state")).toBe("closed");
    expect(surface?.hasAttribute("inert")).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: "Options" }));
    expect(surface?.getAttribute("data-state")).toBe("open");
    expect(surface?.hasAttribute("inert")).toBe(false);
  });

  it("sets the transform origin from the variable the caller passes", () => {
    render(<Demo />);
    const surface = document.querySelector<HTMLElement>("[data-merino-grow]");
    expect(surface?.style.getPropertyValue("--merino-grow-origin")).toBe("top left");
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
