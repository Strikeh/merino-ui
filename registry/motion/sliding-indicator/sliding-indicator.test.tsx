import { readFileSync } from "node:fs";
import path from "node:path";
import { act, render, screen } from "@testing-library/react";
import { useRef } from "react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axeViolations } from "../../contract/harness";
import { animatedProperties, reducedBranches } from "../../contract/motion";
import { Demo } from "./sliding-indicator.demo";
import { useSlidingIndicator } from "./sliding-indicator";
import { Sections } from "./usage";

const css = readFileSync(path.join(import.meta.dirname, "sliding-indicator.css"), "utf8");

describe("behavior", () => {
  it("measures the active item and writes its offset and width as variables", async () => {
    const left = vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return Number(this.dataset["left"] ?? 0);
    });
    const width = vi
      .spyOn(HTMLElement.prototype, "offsetWidth", "get")
      .mockImplementation(function (this: HTMLElement) {
        return Number(this.dataset["width"] ?? 0);
      });
    try {
      render(<Demo />);
      const group = screen.getByRole("group", { name: "Sections" });
      const tab = screen.getByRole("button", { name: "Settings" });
      tab.dataset["left"] = "180";
      tab.dataset["width"] = "64";
      await userEvent.click(tab);
      expect(group.style.getPropertyValue("--merino-indicator-x")).toBe("180");
      expect(group.style.getPropertyValue("--merino-indicator-w")).toBe("64");
    } finally {
      left.mockRestore();
      width.mockRestore();
    }
  });

  it("exposes the active item to assistive technology and hides the bar", async () => {
    render(<Demo />);
    expect(screen.getByRole("button", { name: "Overview" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    await userEvent.click(screen.getByRole("button", { name: "Activity" }));
    expect(screen.getByRole("button", { name: "Activity" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(document.querySelector('[data-part="indicator"]')?.getAttribute("aria-hidden")).toBe(
      "true",
    );
  });

  it("measures again when an item resizes and clears the bar when nothing is active", () => {
    const watched: Element[] = [];
    let notify: () => void = () => undefined;
    class FakeObserver {
      constructor(callback: () => void) {
        notify = callback;
      }
      observe(target: Element) {
        watched.push(target);
      }
      disconnect() {}
    }
    vi.stubGlobal("ResizeObserver", FakeObserver);
    const width = vi
      .spyOn(HTMLElement.prototype, "offsetWidth", "get")
      .mockImplementation(function (this: HTMLElement) {
        return Number(this.dataset["width"] ?? 0);
      });
    try {
      function Bar({ active }: { active: boolean }) {
        const ref = useRef<HTMLDivElement>(null);
        useSlidingIndicator(ref, active);
        return (
          <div ref={ref} data-testid="bar">
            <button type="button" data-active={active ? "true" : "false"} data-width="40">
              One
            </button>
            <button type="button" data-active="false">
              Two
            </button>
          </div>
        );
      }
      const { rerender } = render(<Bar active={true} />);
      const bar = screen.getByTestId("bar");
      expect(watched).toContain(bar.firstElementChild);
      expect(watched).toContain(bar.lastElementChild);
      expect(bar.style.getPropertyValue("--merino-indicator-w")).toBe("40");
      (bar.firstElementChild as HTMLElement).dataset["width"] = "72";
      act(() => notify());
      expect(bar.style.getPropertyValue("--merino-indicator-w")).toBe("72");
      rerender(<Bar active={false} />);
      expect(bar.style.getPropertyValue("--merino-indicator-w")).toBe("");
    } finally {
      width.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it("publishes a section control that is a pressed button and does not submit a form", async () => {
    const submitted = vi.fn();
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submitted();
        }}
      >
        <Sections names={["One", "Two"]} />
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Two" }));
    expect(screen.getByRole("button", { name: "Two" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "One" }).getAttribute("aria-pressed")).toBe("false");
    expect(submitted).not.toHaveBeenCalled();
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
