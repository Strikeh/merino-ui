import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../contract/harness";
import { animatedProperties, reducedBranches } from "../../contract/motion";
import { Demo } from "./error-nudge.demo";

const css = readFileSync(path.join(import.meta.dirname, "error-nudge.css"), "utf8");

describe("behavior", () => {
  it("marks the field invalid only after a failed submit", async () => {
    render(<Demo />);
    const field = screen.getByLabelText("Code");
    expect(field.hasAttribute("data-invalid")).toBe(false);
    await userEvent.click(screen.getByRole("button", { name: "Check code" }));
    expect(field.getAttribute("data-invalid")).toBe("true");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe("That code is not valid.");
  });

  it("alternates the restart marker on each further failure so the nudge replays", async () => {
    render(<Demo />);
    const field = screen.getByLabelText("Code");
    const submit = screen.getByRole("button", { name: "Check code" });
    await userEvent.click(submit);
    const first = field.hasAttribute("data-nudge-alt");
    await userEvent.click(submit);
    expect(field.hasAttribute("data-nudge-alt")).toBe(!first);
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
