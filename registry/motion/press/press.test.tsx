import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../contract/harness";
import { animatedProperties, reducedBranches } from "../../contract/motion";
import { Demo } from "./press.demo";

const css = readFileSync(path.join(import.meta.dirname, "press.css"), "utf8");

describe("behavior", () => {
  it("marks the pressable element and leaves a disabled one marked but inert", async () => {
    render(<Demo />);
    const card = screen.getByRole("button", { name: "Press this card" });
    expect(card.hasAttribute("data-merino-press")).toBe(true);
    const disabled = screen.getByRole("button", { name: "Disabled cards stay still" });
    expect((disabled as HTMLButtonElement).disabled).toBe(true);
    await userEvent.click(card);
    expect(screen.getByRole("status").textContent).toBe("Pressed 1 times");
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

  it("moves only transform", () => {
    expect(animatedProperties(css)).toEqual(["transform"]);
  });
});
