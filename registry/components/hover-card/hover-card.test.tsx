import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract, describeHandOver } from "../../contract/harness";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";

function Example({
  onOpenChange,
  triggerProps = {},
  contentProps = {},
  ...rootProps
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  triggerProps?: Record<string, unknown>;
  contentProps?: Record<string, unknown>;
}) {
  return (
    <>
      <button type="button">Before</button>
      <HoverCard {...rootProps} {...(onOpenChange ? { onOpenChange } : {})}>
        <HoverCardTrigger href="#mara" {...triggerProps}>
          Mara Lindqvist
        </HoverCardTrigger>
        <HoverCardContent {...contentProps}>
          <p>Design lead in Ghent</p>
        </HoverCardContent>
      </HoverCard>
    </>
  );
}

const card = () => document.querySelector<HTMLElement>('[data-slot="hover-card"]');

describeContract({
  slot: "hover-card",
  composable: false,
  root: () => card(),
  render: (props) => <Example defaultOpen contentProps={props} />,
});

describe("interaction", () => {
  // Intent: opens on hover after a delay and on focus.
  it("opens on hover only after the delay, and closes when the pointer leaves", async () => {
    render(<Example triggerProps={{ delay: 300, closeDelay: 50 }} />);
    await userEvent.hover(screen.getByRole("link", { name: "Mara Lindqvist" }));
    expect(card()).toBeNull();
    await waitFor(() => expect(card()).not.toBeNull(), { timeout: 2000 });
    expect(card()?.textContent).toBe("Design lead in Ghent");
    await userEvent.unhover(screen.getByRole("link", { name: "Mara Lindqvist" }));
    await waitFor(() => expect(card()).toBeNull(), { timeout: 2000 });
  });

  it("does not open when the pointer passes through faster than the delay", async () => {
    render(<Example triggerProps={{ delay: 400 }} />);
    const link = screen.getByRole("link", { name: "Mara Lindqvist" });
    await userEvent.hover(link);
    await userEvent.unhover(link);
    await act(() => new Promise((resolve) => setTimeout(resolve, 600)));
    expect(card()).toBeNull();
  });

  it("keeps the trigger a real link", () => {
    render(<Example />);
    expect(screen.getByRole("link", { name: "Mara Lindqvist" }).getAttribute("href")).toBe("#mara");
  });

  it("reports changes and follows the controlled value", async () => {
    const onOpenChange = vi.fn();
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <Example
          open={open}
          triggerProps={{ delay: 0 }}
          onOpenChange={(next) => {
            onOpenChange(next);
            setOpen(next);
          }}
        />
      );
    }
    render(<Controlled />);
    await userEvent.hover(screen.getByRole("link", { name: "Mara Lindqvist" }));
    await waitFor(() => expect(card()).not.toBeNull());
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
  });

  it("stays closed when the parent does not accept the change", async () => {
    render(<Example open={false} onOpenChange={() => undefined} triggerProps={{ delay: 0 }} />);
    await userEvent.hover(screen.getByRole("link", { name: "Mara Lindqvist" }));
    await act(() => new Promise((resolve) => setTimeout(resolve, 200)));
    expect(card()).toBeNull();
  });
});

describe("keyboard", () => {
  it("opens when the trigger takes focus and closes on Escape", async () => {
    render(<Example triggerProps={{ delay: 0 }} />);
    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Mara Lindqvist" }));
    await waitFor(() => expect(card()).not.toBeNull(), { timeout: 2000 });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(card()).toBeNull());
  });

  it("does not close on Escape when the parent refuses", async () => {
    render(<Example open onOpenChange={() => undefined} />);
    await waitFor(() => expect(card()).not.toBeNull());
    await userEvent.keyboard("{Escape}");
    expect(card()).not.toBeNull();
  });
});

// Intent: "menus, dialogs and tooltips that portal out take the surface of where they open", also
// where links on different surfaces share one card and hand it over while it is open.
describeHandOver({
  delay: "no",
  render: (second) => (
    <>
      <HoverCard>
        <div data-surface="solid">
          <HoverCardTrigger render={<button type="button" />} delay={0} closeDelay={0}>
            First
          </HoverCardTrigger>
        </div>
        <div data-surface="glass" data-glass="dense">
          {second ? (
            <HoverCardTrigger render={<button type="button" />} delay={0} closeDelay={0}>
              Second
            </HoverCardTrigger>
          ) : null}
        </div>
        <HoverCardContent role="dialog" aria-label="Shared">
          Shared
        </HoverCardContent>
      </HoverCard>
      <HoverCard>
        <HoverCardTrigger render={<button type="button" />} delay={0} closeDelay={0}>
          Other
        </HoverCardTrigger>
        <HoverCardContent role="dialog" aria-label="Unrelated">
          Unrelated
        </HoverCardContent>
      </HoverCard>
    </>
  ),
  role: "dialog",
  positioner: "hover-card-positioner",
  open: (control) => userEvent.hover(control),
  close: (control) => userEvent.unhover(control),
});

describe("axe", () => {
  it("has no violations while open", async () => {
    render(<Example defaultOpen />);
    await waitFor(() => expect(card()).not.toBeNull());
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("flags a trigger link without a name, proving the check can fail", async () => {
    render(
      <HoverCard defaultOpen>
        <HoverCardTrigger href="#nobody" />
        <HoverCardContent>
          <p>Nobody</p>
        </HoverCardContent>
      </HoverCard>,
    );
    await waitFor(() => expect(card()).not.toBeNull());
    expect((await axeViolations(document.body)).join()).toContain("link-name");
  });
});
