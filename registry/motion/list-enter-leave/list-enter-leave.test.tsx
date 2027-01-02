import { readFileSync } from "node:fs";
import path from "node:path";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../contract/harness";
import {
  animatedProperties,
  controllableAnimation,
  reducedBranches,
  stubGetAnimations,
} from "../../contract/motion";
import { Demo } from "./list-enter-leave.demo";
import { Messages } from "./usage";

const css = readFileSync(path.join(import.meta.dirname, "list-enter-leave.css"), "utf8");

describe("behavior", () => {
  it("adds a row that carries the enter hook and no leaving state", async () => {
    render(<Demo />);
    await userEvent.click(screen.getByRole("button", { name: "Add task" }));
    const added = screen.getByText("Task 3").closest("li");
    expect(added?.hasAttribute("data-merino-list-item")).toBe(true);
    expect(added?.hasAttribute("data-state")).toBe(false);
  });

  it("lets the oldest task leave for each one added, so the demo never outgrows its preview", async () => {
    render(<Demo />);
    const add = screen.getByRole("button", { name: "Add task" });
    await userEvent.click(add);
    await userEvent.click(add);
    const tasks = () =>
      screen
        .getAllByRole("button", { name: /^Remove / })
        .map((task) => task.getAttribute("aria-label"));
    await waitFor(() => expect(tasks()).toEqual(["Remove Task 3", "Remove Task 4"]));
  });

  const rowsLeft = () => screen.getAllByRole("listitem", { hidden: true }).length;
  const remove = async () =>
    userEvent.click(screen.getByRole("button", { name: "Remove Water the plants" }));

  it("marks a removed row as leaving and deletes it when its exit finishes", async () => {
    const exit = controllableAnimation();
    const restore = stubGetAnimations([exit.animation]);
    try {
      render(<Demo />);
      await remove();
      const row = screen.getAllByRole("listitem", { hidden: true })[0] as HTMLElement;
      expect(row.getAttribute("data-state")).toBe("leaving");
      expect(row.hasAttribute("inert")).toBe(true);
      expect(rowsLeft()).toBe(2);
      await act(() => {
        exit.finish();
        return Promise.resolve();
      });
      expect(rowsLeft()).toBe(1);
    } finally {
      restore();
    }
  });

  it("deletes the row when its exit is cancelled", async () => {
    const exit = controllableAnimation();
    const restore = stubGetAnimations([exit.animation]);
    try {
      render(<Demo />);
      await remove();
      expect(rowsLeft()).toBe(2);
      await act(() => {
        exit.cancel();
        return Promise.resolve();
      });
      expect(rowsLeft()).toBe(1);
    } finally {
      restore();
    }
  });

  it("ignores an unrelated endless animation on the row", async () => {
    const other = controllableAnimation("pulse");
    const restore = stubGetAnimations([other.animation]);
    try {
      render(<Demo />);
      await remove();
      await waitFor(() => expect(rowsLeft()).toBe(1));
    } finally {
      restore();
    }
  });

  it("deletes the row when no exit runs", async () => {
    const restore = stubGetAnimations([]);
    try {
      render(<Demo />);
      await remove();
      await waitFor(() => expect(rowsLeft()).toBe(1));
    } finally {
      restore();
    }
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

// Intent (approved plan): nothing moves on the first render, also for a list copied from the Usage code.
describe("the published Usage", () => {
  it("marks the rows of the first render still and a row added later not", async () => {
    // A first message that reads like an added one stays its own row.
    render(<Messages first={["Hello", "New message 1"]} />);
    await userEvent.click(screen.getByRole("button", { name: "Add a message" }));
    const rows = [...screen.getByRole("list").children].map((row) => [
      row.textContent,
      row.hasAttribute("data-merino-list-still"),
    ]);
    expect(rows).toEqual([
      ["Hello", true],
      ["New message 1", true],
      ["New message 1", false],
    ]);
  });
});
