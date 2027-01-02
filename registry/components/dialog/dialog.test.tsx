import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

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
      <button type="button">Before</button>
      <Dialog {...rootProps} {...(onOpenChange ? { onOpenChange } : {})}>
        <DialogTrigger>Open settings</DialogTrigger>
        <DialogContent {...contentProps}>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>Change how the project behaves.</DialogDescription>
          <input aria-label="Project name" />
          <DialogFooter>
            <DialogClose>Cancel</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

describeContract({
  slot: "dialog",
  composable: false,
  root: () => document.querySelector<HTMLElement>('[data-slot="dialog"]'),
  render: (props) => <Example defaultOpen contentProps={props} />,
});

describe("interaction", () => {
  it("opens from the trigger as a named dialog and closes from Cancel", async () => {
    render(<Example />);
    expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Open settings" }));
    const dialog = await screen.findByRole("dialog", { name: "Settings" });
    expect(dialog.dataset["slot"]).toBe("dialog");
    expect(dialog.getAttribute("aria-describedby")).toBe(
      screen.getByText("Change how the project behaves.").id,
    );
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("closes from the corner close button", async () => {
    render(<Example defaultOpen />);
    await userEvent.click(await screen.findByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("can omit the corner close button", async () => {
    render(<Example defaultOpen contentProps={{ showClose: false }} />);
    await screen.findByRole("dialog");
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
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
    await userEvent.click(screen.getByRole("button", { name: "Open settings" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    await screen.findByRole("dialog");
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("stays open when the parent does not accept the change", async () => {
    render(<Example open onOpenChange={() => undefined} />);
    await userEvent.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("lets the trigger render as the caller's own element", () => {
    render(
      <Dialog>
        <DialogTrigger render={<a href="#open" />}>Open as link</DialogTrigger>
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    const trigger = screen.getByText("Open as link");
    expect(trigger.tagName).toBe("A");
    expect(trigger.dataset["slot"]).toBe("dialog-trigger");
  });
});

describe("keyboard", () => {
  it("moves focus into the dialog on open and returns it to the trigger on Escape", async () => {
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Open settings" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });

  it("keeps Tab inside the dialog", async () => {
    render(<Example defaultOpen />);
    const dialog = await screen.findByRole("dialog");
    for (let i = 0; i < 6; i += 1) {
      await userEvent.tab();
      await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    }
  });

  it("does not close on Escape when the parent refuses", async () => {
    render(<Example open onOpenChange={() => undefined} />);
    await screen.findByRole("dialog");
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBeTruthy();
  });
});

describe("axe", () => {
  it("has no violations while open", async () => {
    render(<Example defaultOpen />);
    await screen.findByRole("dialog");
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("flags a dialog without a title, proving the check can fail", async () => {
    render(
      <Dialog defaultOpen>
        <DialogContent showClose={false}>
          <p>No title here</p>
        </DialogContent>
      </Dialog>,
    );
    await screen.findByRole("dialog");
    expect((await axeViolations(document.body)).join()).toContain("aria-dialog-name");
  });
});

// Intent: the approved goal "menus, dialogs and tooltips that portal out take the surface of where they
// open". State opens this one while the focus is in another region.
it("takes its own trigger's surface when state opens it, not the focused control's", async () => {
  function Controlled() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Elsewhere
        </button>
        <div data-surface="glass">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger>Open</DialogTrigger>
            <DialogContent>
              <DialogTitle>Settings</DialogTitle>
            </DialogContent>
          </Dialog>
        </div>
      </>
    );
  }
  render(<Controlled />);
  await userEvent.setup().click(screen.getByRole("button", { name: "Elsewhere" }));
  await waitFor(() =>
    expect(
      document.querySelector('[data-slot="dialog-viewport"]')?.getAttribute("data-surface"),
    ).toBe("glass"),
  );
});
