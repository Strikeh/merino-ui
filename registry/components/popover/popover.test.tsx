import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract, describeHandOver } from "../../contract/harness";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "./popover";

function Example({
  onOpenChange,
  contentProps = {},
  ...rootProps
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  contentProps?: Record<string, unknown>;
}) {
  return (
    <>
      <button type="button">Outside</button>
      <Popover {...rootProps} {...(onOpenChange ? { onOpenChange } : {})}>
        <PopoverTrigger>Share report</PopoverTrigger>
        <PopoverContent {...contentProps}>
          <PopoverTitle>Share this report</PopoverTitle>
          <PopoverDescription>Anyone on your team can view it.</PopoverDescription>
          <input aria-label="Email address" />
          <PopoverClose>Done</PopoverClose>
        </PopoverContent>
      </Popover>
    </>
  );
}

describeContract({
  slot: "popover",
  composable: false,
  root: () => document.querySelector<HTMLElement>('[data-slot="popover"]'),
  render: (props) => <Example defaultOpen contentProps={props} />,
});

describe("interaction", () => {
  it("opens from the trigger as a named dialog and closes from Done", async () => {
    render(<Example />);
    expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Share report" }));
    const popup = await screen.findByRole("dialog", { name: "Share this report" });
    expect(popup.dataset["slot"]).toBe("popover");
    expect(popup.getAttribute("aria-describedby")).toBe(
      screen.getByText("Anyone on your team can view it.").id,
    );
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("closes on a click outside", async () => {
    render(<Example defaultOpen />);
    await screen.findByRole("dialog");
    await userEvent.click(screen.getByRole("button", { name: "Outside" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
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
    await userEvent.click(screen.getByRole("button", { name: "Share report" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    await screen.findByRole("dialog");
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("stays open when the parent does not accept the change", async () => {
    render(<Example open onOpenChange={() => undefined} />);
    await userEvent.click(await screen.findByRole("button", { name: "Done" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("leaves the page interactive by default and marks the size and arrow", async () => {
    render(<Example defaultOpen contentProps={{ size: "sm", arrow: true }} />);
    const popup = await screen.findByRole("dialog");
    expect(popup.dataset["size"]).toBe("sm");
    expect(popup.querySelector('[data-slot="popover-arrow"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: "Outside" }).closest("[inert]")).toBeNull();
  });

  it("lets the trigger render as the caller's own element", () => {
    render(
      <Popover>
        <PopoverTrigger nativeButton={false} render={<a href="#open" />}>
          Open as link
        </PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Title</PopoverTitle>
        </PopoverContent>
      </Popover>,
    );
    const trigger = screen.getByText("Open as link");
    expect(trigger.tagName).toBe("A");
    expect(trigger.dataset["slot"]).toBe("popover-trigger");
  });
});

describe("keyboard", () => {
  it("opens with Enter, moves focus inside and returns it to the trigger on Escape", async () => {
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Share report" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const popup = await screen.findByRole("dialog");
    await waitFor(() => expect(popup.contains(document.activeElement)).toBe(true));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });

  it("opens with Space on the trigger", async () => {
    render(<Example />);
    screen.getByRole("button", { name: "Share report" }).focus();
    await userEvent.keyboard(" ");
    expect(await screen.findByRole("dialog")).toBeTruthy();
  });

  it("does not close on Escape when the parent refuses", async () => {
    render(<Example open onOpenChange={() => undefined} />);
    await screen.findByRole("dialog");
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBeTruthy();
  });
});

// Intent: "menus, dialogs and tooltips that portal out take the surface of where they open", also
// where controls on different surfaces share one popover and hand it over while it is open.
describeHandOver({
  delay: "no",
  render: (second) => (
    <>
      <Popover>
        <div data-surface="solid">
          <PopoverTrigger>First</PopoverTrigger>
        </div>
        <div data-surface="glass" data-glass="dense">
          {second ? <PopoverTrigger>Second</PopoverTrigger> : null}
        </div>
        <PopoverContent aria-label="Shared">Shared</PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger>Other</PopoverTrigger>
        <PopoverContent aria-label="Unrelated">Unrelated</PopoverContent>
      </Popover>
    </>
  ),
  role: "dialog",
  positioner: "popover-positioner",
  open: (control) => userEvent.click(control),
  close: (control) => userEvent.click(control),
});

describe("axe", () => {
  it("has no violations while open", async () => {
    render(<Example defaultOpen />);
    await screen.findByRole("dialog");
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("flags an unnamed control inside, proving the check can fail", async () => {
    render(
      <Popover defaultOpen>
        <PopoverContent aria-label="Notes">
          <button type="button" />
        </PopoverContent>
      </Popover>,
    );
    await screen.findByRole("dialog");
    expect((await axeViolations(document.body)).join()).toContain("button-name");
  });
});
