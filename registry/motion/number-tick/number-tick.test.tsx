import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../contract/harness";
import { animatedProperties, reducedBranches } from "../../contract/motion";
import { Demo } from "./number-tick.demo";
import { NumberTick } from "./number-tick";

const css = readFileSync(path.join(import.meta.dirname, "number-tick.css"), "utf8");

describe("behavior", () => {
  it("renders one digit strip per digit and names the whole number", () => {
    render(<Demo />);
    const number = document.querySelector("[data-merino-tick]");
    expect(number?.querySelector(".sr-only")?.textContent).toBe("1,284");
    expect(number?.querySelectorAll('[data-part="strip"]')).toHaveLength(4);
  });

  it("points each strip at its digit when the value changes", async () => {
    render(<Demo />);
    await userEvent.click(screen.getByRole("button", { name: "Add 37" }));
    const strips = [...document.querySelectorAll<HTMLElement>('[data-part="strip"]')];
    expect(document.querySelector("[data-merino-tick] .sr-only")?.textContent).toBe("1,321");
    expect(strips.map((strip) => strip.style.getPropertyValue("--merino-digit"))).toEqual([
      "1",
      "3",
      "2",
      "1",
    ]);
  });

  it("keeps the digit columns mounted when a digit is added", async () => {
    render(<Demo />);
    const last = document.querySelectorAll('[data-part="strip"]')[3];
    for (let step = 0; step < 6; step++)
      await userEvent.click(screen.getByRole("button", { name: "Add 37" }));
    // 1284 + 222 = 1506; same width, last column is the same node.
    expect(document.querySelectorAll('[data-part="strip"]')[3]).toBe(last);
  });

  it("rolls a carry through nines and keeps the columns it already had", () => {
    const { rerender } = render(<NumberTick value={99} />);
    const before = [...document.querySelectorAll('[data-part="strip"]')];
    rerender(<NumberTick value={100} />);
    const after = [...document.querySelectorAll<HTMLElement>('[data-part="strip"]')];
    expect(after.map((strip) => strip.style.getPropertyValue("--merino-digit"))).toEqual([
      "1",
      "0",
      "0",
    ]);
    // 99 -> 100 wraps both existing digits from 9 to 0 inside the columns they had.
    expect(after.slice(1)).toEqual(before);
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
