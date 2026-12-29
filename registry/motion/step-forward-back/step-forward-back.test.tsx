import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axeViolations } from "../../contract/harness";
import { animatedProperties, reducedBranches } from "../../contract/motion";
import { Demo } from "./step-forward-back.demo";
import { Wizard } from "./usage";

const css = readFileSync(path.join(import.meta.dirname, "step-forward-back.css"), "utf8");

describe("behavior", () => {
  it("shows the first step without a direction so nothing animates on load", () => {
    render(<Demo />);
    const panel = document.querySelector("[data-merino-step]");
    expect(panel?.hasAttribute("data-direction")).toBe(false);
    expect(screen.getByRole("heading").textContent).toBe("Account");
  });

  it("marks Next as forward and Back as back, and moves focus to the new heading", async () => {
    render(<Demo />);
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(document.querySelector("[data-merino-step]")?.getAttribute("data-direction")).toBe(
      "forward",
    );
    expect(document.activeElement).toBe(screen.getByRole("heading"));
    await userEvent.click(screen.getByText("Back"));
    expect(document.querySelector("[data-merino-step]")?.getAttribute("data-direction")).toBe(
      "back",
    );
    expect(screen.getByRole("heading").textContent).toBe("Account");
  });

  it("moves the copyable wizard's steps inside a form without submitting it", async () => {
    const submitted = vi.fn();
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submitted();
        }}
      >
        <Wizard steps={["One", "Two"]} />
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(document.querySelector("[data-merino-step]")?.textContent).toBe("Two");
    await userEvent.click(screen.getByText("Back"));
    expect(submitted).not.toHaveBeenCalled();
  });

  it("keeps the copyable wizard inside its steps and hands focus to the new step", async () => {
    render(<Wizard steps={["One", "Two"]} />);
    const back = screen.getByRole("button", { name: "Back" });
    const next = screen.getByRole("button", { name: "Next" });
    expect((back as HTMLButtonElement).disabled).toBe(true);
    await userEvent.click(next);
    expect(screen.getByText("Two")).toBe(document.activeElement);
    expect((next as HTMLButtonElement).disabled).toBe(true);
    await userEvent.click(next);
    expect(screen.getByText("Two")).toBeTruthy();
    await userEvent.click(back);
    expect(screen.getByText("One")).toBe(document.activeElement);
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
