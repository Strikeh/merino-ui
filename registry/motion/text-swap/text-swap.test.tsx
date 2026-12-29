import { readFileSync } from "node:fs";
import path from "node:path";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../contract/harness";
import {
  animatedProperties,
  controllableAnimation,
  reducedBranches,
  stubGetAnimations,
} from "../../contract/motion";
import { Demo } from "./text-swap.demo";

const css = readFileSync(path.join(import.meta.dirname, "text-swap.css"), "utf8");

describe("behavior", () => {
  it("shows the first text without an enter animation", () => {
    render(<Demo />);
    const current = document.querySelector('[data-merino-text-swap] > [data-state="in"]');
    expect(current?.textContent).toBe("Unsaved changes");
    expect(current?.hasAttribute("data-initial")).toBe(true);
  });

  it("keeps the old text as a hidden copy until its exit ends", async () => {
    const exit = controllableAnimation("merino-text-out");
    const restore = stubGetAnimations([exit.animation]);
    try {
      render(<Demo />);
      await userEvent.click(screen.getByRole("button", { name: "Save" }));
      const leaving = document.querySelector<HTMLElement>('[data-state="out"]');
      expect(leaving?.textContent).toBe("Unsaved changes");
      expect(leaving?.getAttribute("aria-hidden")).toBe("true");
      expect(document.querySelector('[data-state="in"]')?.textContent).toBe("All changes saved");
      await act(() => {
        exit.finish();
        return Promise.resolve();
      });
      expect(document.querySelector('[data-state="out"]')).toBeNull();
    } finally {
      restore();
    }
  });

  it("drops the old text when its exit is cancelled", async () => {
    const exit = controllableAnimation("merino-text-out");
    const restore = stubGetAnimations([exit.animation]);
    try {
      render(<Demo />);
      await userEvent.click(screen.getByRole("button", { name: "Save" }));
      expect(document.querySelector('[data-state="out"]')).not.toBeNull();
      await act(() => {
        exit.cancel();
        return Promise.resolve();
      });
      expect(document.querySelector('[data-state="out"]')).toBeNull();
    } finally {
      restore();
    }
  });

  it("ignores an unrelated endless animation on the old text", async () => {
    const restore = stubGetAnimations([controllableAnimation("pulse").animation]);
    try {
      render(<Demo />);
      await userEvent.click(screen.getByRole("button", { name: "Save" }));
      await act(() => Promise.resolve());
      expect(document.querySelector('[data-state="out"]')).toBeNull();
    } finally {
      restore();
    }
  });

  it("drops the old text at once when no animation runs, so two texts never overlap", async () => {
    const restore = stubGetAnimations([]);
    try {
      render(<Demo />);
      await userEvent.click(screen.getByRole("button", { name: "Save" }));
      await act(() => Promise.resolve());
      expect(document.querySelector('[data-state="out"]')).toBeNull();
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

  it("moves only filter, opacity, transform", () => {
    expect(animatedProperties(css)).toEqual(["filter", "opacity", "transform"]);
  });
});
