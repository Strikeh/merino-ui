import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Backdrop, BackdropPanel } from "./backdrop";

describeContract({
  slot: "backdrop",
  render: (props) => (
    <Backdrop {...props}>
      <BackdropPanel>Cabin by the lake</BackdropPanel>
    </Backdrop>
  ),
});

// Intent: the approved split "surface-free", a picture plus a readable glass panel. The hooks asserted
// here are the ones the foundation's glass rules read (docs/tokens.md, Glass).
describe("interaction", () => {
  it("puts its content on a glass surface, with a pane the foundation blurs", () => {
    render(
      <Backdrop>
        <BackdropPanel>Cabin</BackdropPanel>
      </Backdrop>,
    );
    const panel = screen.getByText("Cabin");
    expect(panel.closest("[data-surface]")?.getAttribute("data-surface")).toBe("glass");
    expect(panel.hasAttribute("data-pane")).toBe(true);
  });

  it("sets a strength only when asked, so the surrounding one otherwise holds", () => {
    const { container, rerender } = render(<Backdrop />);
    const root = container.querySelector('[data-slot="backdrop"]');
    expect(root?.hasAttribute("data-glass")).toBe(false);
    rerender(<Backdrop strength="dense" />);
    expect(root?.getAttribute("data-glass")).toBe("dense");
  });

  it("draws a picture only when it has one, and names it only when it says something", () => {
    const { container, rerender } = render(<Backdrop />);
    expect(container.querySelector("img")).toBeNull();
    rerender(<Backdrop src="evening.webp" />);
    expect(screen.queryByRole("img")).toBeNull();
    rerender(<Backdrop src="evening.webp" alt="A lake at dusk" />);
    expect(screen.getByRole("img", { name: "A lake at dusk" })).toBeDefined();
  });
});

describe("keyboard", () => {
  it("adds no tab stop of its own", async () => {
    render(
      <Backdrop src="evening.webp">
        <BackdropPanel>
          <button type="button">Reserve</button>
        </BackdropPanel>
      </Backdrop>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Reserve" }));
  });
});

describe("axe", () => {
  it("has no violations with a picture and a panel", async () => {
    render(
      <Backdrop src="evening.webp">
        <BackdropPanel>
          <h3>Cabin by the lake</h3>
        </BackdropPanel>
      </Backdrop>,
    );
    expect(await axeViolations(document.body)).toEqual([]);
  });
});
