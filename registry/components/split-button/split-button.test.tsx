import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import * as Menu from "../dropdown-menu/dropdown-menu";
import { SplitButton, type SplitButtonProps } from "./split-button";

const menu = (
  <>
    <Menu.DropdownMenuItem>Publish and notify</Menu.DropdownMenuItem>
    <Menu.DropdownMenuItem>Schedule</Menu.DropdownMenuItem>
  </>
);

function Publish(props: Partial<SplitButtonProps>) {
  return (
    <SplitButton menu={menu} {...props}>
      Publish
    </SplitButton>
  );
}

// Intent source: the button-family plan (split-button): two Tab stops, menuLabel "More options",
// the menu never repeats the main action, chevron turns while open.
describeContract({
  slot: "split-button",
  composable: false,
  passthrough: (container) =>
    container.querySelector<HTMLElement>('[data-slot="split-button-main"]'),
  render: (props) => <Publish {...props} />,
});

describe("interaction", () => {
  it("runs the main action without opening the menu", async () => {
    const onClick = vi.fn();
    render(<Publish onClick={onClick} />);
    await userEvent.click(screen.getByRole("button", { name: "Publish" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("names the trigger More options by default and lets the caller rename it", () => {
    const { unmount } = render(<Publish />);
    expect(screen.getByRole("button", { name: "More options" })).toBeTruthy();
    unmount();
    render(<Publish menuLabel="Other ways to publish" />);
    expect(screen.getByRole("button", { name: "Other ways to publish" })).toBeTruthy();
  });

  it("opens the menu from the trigger and shows the alternatives, not the main action", async () => {
    render(<Publish />);
    await userEvent.click(screen.getByRole("button", { name: "More options" }));
    const items = await screen.findAllByRole("menuitem");
    expect(items.map((item) => item.textContent)).toEqual(["Publish and notify", "Schedule"]);
  });

  it("marks the trigger open while the menu is open, which turns the chevron", async () => {
    render(<Publish />);
    const trigger = screen.getByRole("button", { name: "More options" });
    expect(trigger.hasAttribute("data-popup-open")).toBe(false);
    await userEvent.click(trigger);
    await screen.findByRole("menu");
    expect(trigger.hasAttribute("data-popup-open")).toBe(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
  });

  it("works controlled: the menu follows menuOpen", async () => {
    const onMenuOpenChange = vi.fn();
    render(<Publish menuOpen={false} onMenuOpenChange={onMenuOpenChange} />);
    await userEvent.click(screen.getByRole("button", { name: "More options" }));
    await waitFor(() => expect(onMenuOpenChange).toHaveBeenCalledWith(true));
    expect(screen.queryByRole("menu")).toBeNull();
  });

  // The contract's Portals row: a theme set on part of a page reaches an overlay through container.
  it("opens the menu inside the container, within its theme", async () => {
    function Themed() {
      const section = useRef<HTMLElement>(null);
      return (
        <section ref={section} data-theme="dark">
          <Publish container={section} />
        </section>
      );
    }
    render(<Themed />);
    await userEvent.click(screen.getByRole("button", { name: "More options" }));
    const opened = await screen.findByRole("menu");
    expect(opened.closest("[data-theme]")?.getAttribute("data-theme")).toBe("dark");
  });

  it("describes variant and size through data attributes and defaults to secondary and md", () => {
    render(<Publish />);
    const root = document.querySelector<HTMLElement>('[data-slot="split-button"]');
    expect(root?.dataset["variant"]).toBe("secondary");
    expect(root?.dataset["size"]).toBe("md");
  });

  it("disables both parts together", () => {
    render(<Publish disabled />);
    expect(screen.getByRole("button", { name: "Publish" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("button", { name: "More options" }).hasAttribute("disabled")).toBe(
      true,
    );
  });
});

describe("keyboard", () => {
  it("has two Tab stops: the main action, then the menu trigger", async () => {
    render(
      <>
        <Publish />
        <button type="button">After</button>
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Publish" }));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "More options" }));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
  });

  it("opens the menu with Enter, moves with the arrow keys and closes with Escape back to the trigger", async () => {
    render(<Publish />);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menu");
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Schedule");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "More options" }));
  });
});

describe("axe", () => {
  it("has no violations closed or open, in both looks", async () => {
    const { container } = render(
      <div>
        <Publish variant="primary" />
        <Publish defaultMenuOpen />
      </div>,
    );
    await screen.findByRole("menu");
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a menu trigger with no name, proving the check can fail", async () => {
    const { container } = render(<Publish menuLabel="" />);
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
