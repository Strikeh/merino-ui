import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../contract/harness";
import { animatedProperties, reducedBranches } from "../../contract/motion";
import { Demo } from "./fold-open.demo";

const css = readFileSync(path.join(import.meta.dirname, "fold-open.css"), "utf8");

describe("behavior", () => {
  it("starts folded and inert and unfolds when the trigger is pressed", async () => {
    render(<Demo />);
    const panel = document.querySelector("[data-merino-fold]");
    expect(panel?.getAttribute("data-state")).toBe("closed");
    expect(panel?.hasAttribute("inert")).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: "Shipping details" }));
    expect(panel?.getAttribute("data-state")).toBe("open");
    expect(panel?.hasAttribute("inert")).toBe(false);
  });

  it("reports the state to assistive technology through aria-expanded", async () => {
    render(<Demo />);
    const trigger = screen.getByRole("button", { name: "Shipping details" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    await userEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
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

  it("moves only grid-template-rows, opacity and translate", () => {
    expect(animatedProperties(css)).toEqual(["grid-template-rows", "opacity", "translate"]);
  });
});
