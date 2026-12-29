import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { FormEvent } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations } from "../../contract/harness";
import { animatedProperties, reducedBranches } from "../../contract/motion";
import { Demo } from "./busy-button.demo";
import { SaveButton } from "./usage";

const css = readFileSync(path.join(import.meta.dirname, "busy-button.css"), "utf8");

const save = () => screen.getByRole("button", { name: "Save changes" });

describe("behavior", () => {
  it("keeps the label as the accessible name and turns busy on press", async () => {
    render(<Demo />);
    const button = screen.getByRole("button", { name: "Save changes" });
    expect(button.hasAttribute("aria-busy") && button.getAttribute("aria-busy") === "true").toBe(
      false,
    );
    await userEvent.click(button);
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.matches('[aria-disabled="true"]')).toBe(true);
    expect(screen.getByRole("status").textContent).toBe("Saving");
  });

  it("renders three decorative dots", () => {
    render(<Demo />);
    expect(document.querySelectorAll('[data-part="dot"]')).toHaveLength(3);
    expect(document.querySelector('[data-part="dots"]')?.getAttribute("aria-hidden")).toBe("true");
  });

  it("does not submit again while busy, and submits when idle", async () => {
    const submit = vi.fn((event: FormEvent) => event.preventDefault());
    const { rerender } = render(
      <form onSubmit={submit}>
        <SaveButton saving={true} />
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(submit).not.toHaveBeenCalled();
    rerender(
      <form onSubmit={submit}>
        <SaveButton saving={false} />
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(submit).toHaveBeenCalledTimes(1);
  });

  it("lets the demo finish and start again", async () => {
    render(<Demo />);
    await userEvent.click(save());
    await userEvent.click(screen.getByRole("button", { name: "Finish saving" }));
    expect(screen.getByRole("status").textContent).toBe("Idle");
    await userEvent.click(save());
    expect(screen.getByRole("status").textContent).toBe("Saving");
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
