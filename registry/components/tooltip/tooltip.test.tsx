import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract, describeHandOver } from "../../contract/harness";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipShortcut,
  TooltipTrigger,
} from "./tooltip";

function Example({
  onOpenChange,
  contentProps = {},
  ...rootProps
}: {
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
  contentProps?: Record<string, unknown>;
}) {
  return (
    <TooltipProvider delay={0}>
      <Tooltip {...rootProps} {...(onOpenChange ? { onOpenChange } : {})}>
        <TooltipTrigger>Save</TooltipTrigger>
        <TooltipContent {...contentProps}>
          Save changes <TooltipShortcut keys="Mod S" />
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

describeContract({
  slot: "tooltip",
  composable: false,
  root: () => document.querySelector<HTMLElement>('[data-slot="tooltip"]'),
  render: (props) => <Example defaultOpen contentProps={props} />,
});

describe("interaction", () => {
  it("shows its text as a tooltip on hover and hides it when the pointer leaves", async () => {
    render(<Example />);
    expect(screen.queryByRole("tooltip")).toBeNull();
    await userEvent.hover(screen.getByRole("button", { name: "Save" }));
    const tip = await screen.findByRole("tooltip");
    expect(tip.textContent).toBe("Save changes Ctrl S");
    expect(tip.dataset["slot"]).toBe("tooltip");
    await userEvent.unhover(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
  });

  it("describes the trigger while open", async () => {
    render(<Example defaultOpen />);
    const tip = await screen.findByRole("tooltip");
    expect(screen.getByRole("button", { name: "Save" }).getAttribute("aria-describedby")).toBe(
      tip.id,
    );
  });

  it("reports changes and follows the controlled value", async () => {
    const onOpenChange = vi.fn();
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <Example
          open={open}
          onOpenChange={(next) => {
            onOpenChange(next);
            setOpen(next);
          }}
        />
      );
    }
    render(<Controlled />);
    await userEvent.hover(screen.getByRole("button", { name: "Save" }));
    await screen.findByRole("tooltip");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    await userEvent.unhover(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(onOpenChange).toHaveBeenLastCalledWith(false));
  });

  it("stays open when the parent does not accept the change", async () => {
    render(<Example open onOpenChange={() => undefined} />);
    await screen.findByRole("tooltip");
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("tooltip")).toBeTruthy();
  });

  it("does not open when disabled", async () => {
    render(<Example disabled />);
    await userEvent.hover(screen.getByRole("button", { name: "Save" }));
    await userEvent.tab();
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("draws an arrow only when asked", async () => {
    const { unmount } = render(<Example defaultOpen />);
    await screen.findByRole("tooltip");
    expect(document.querySelector('[data-slot="tooltip-arrow"]')).toBeNull();
    unmount();
    render(<Example defaultOpen contentProps={{ arrow: true }} />);
    await screen.findByRole("tooltip");
    expect(document.querySelector('[data-slot="tooltip-arrow"]')).not.toBeNull();
  });

  it("lets the trigger render as the caller's own element", () => {
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger render={<a href="#home" />}>Home</TooltipTrigger>
          <TooltipContent>Go home</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    const trigger = screen.getByText("Home");
    expect(trigger.tagName).toBe("A");
    expect(trigger.dataset["slot"]).toBe("tooltip-trigger");
  });
});

describe("keyboard", () => {
  it("opens on focus without taking focus and closes on Escape", async () => {
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Save" });
    await userEvent.tab();
    expect(document.activeElement).toBe(trigger);
    await screen.findByRole("tooltip");
    expect(document.activeElement).toBe(trigger);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });

  it("is not a tab stop: Tab from the trigger leaves the page", async () => {
    render(
      <>
        <Example defaultOpen />
        <button type="button">After</button>
      </>,
    );
    await screen.findByRole("tooltip");
    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
  });
});

// Intent: "menus, dialogs and tooltips that portal out take the surface of where they open", also
// where two controls share one tooltip, leave its description off and hand it over while it is open.
describeHandOver({
  delay: "the provider's",
  render: (second) => (
    <TooltipProvider delay={0}>
      <Tooltip>
        <div data-surface="solid">
          <TooltipTrigger aria-describedby={undefined}>First</TooltipTrigger>
        </div>
        <div data-surface="glass" data-glass="dense">
          {second ? <TooltipTrigger aria-describedby={undefined}>Second</TooltipTrigger> : null}
        </div>
        <TooltipContent>Shared</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger>Other</TooltipTrigger>
        <TooltipContent>Unrelated</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ),
  role: "tooltip",
  positioner: "tooltip-positioner",
  open: (control) => userEvent.hover(control),
  close: (control) => userEvent.unhover(control),
});

describe("axe", () => {
  it("has no violations while open", async () => {
    render(<Example defaultOpen />);
    await screen.findByRole("tooltip");
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("flags an icon-only trigger with no name, proving the check can fail", async () => {
    render(
      <TooltipProvider>
        <Tooltip defaultOpen>
          <TooltipTrigger render={<button type="button" />} />
          <TooltipContent>Only a tooltip names me</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    await screen.findByRole("tooltip");
    expect((await axeViolations(document.body)).join()).toContain("button-name");
  });
});
