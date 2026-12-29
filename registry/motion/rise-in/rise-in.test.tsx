import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../contract/harness";
import { animatedProperties, reducedBranches } from "../../contract/motion";
import { Demo } from "./rise-in.demo";

const css = readFileSync(path.join(import.meta.dirname, "rise-in.css"), "utf8");

describe("behavior", () => {
  it("marks every row to rise in, with an index that grows down the list", () => {
    render(<Demo />);
    const rows = screen.getAllByRole("listitem", { hidden: false });
    expect(rows.map((row) => row.hasAttribute("data-merino-rise-in"))).toEqual([true, true, true]);
    expect(rows.map((row) => row.style.getPropertyValue("--merino-rise-index"))).toEqual([
      "0",
      "1",
      "2",
    ]);
  });

  it("replays by remounting the rows, which restarts the animation", async () => {
    render(<Demo />);
    const first = screen.getAllByRole("listitem", { hidden: false })[0];
    await userEvent.click(screen.getByRole("button", { name: "Replay" }));
    expect(screen.getAllByRole("listitem", { hidden: false })[0]).not.toBe(first);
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
