import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Button } from "../button/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogIcon,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog";

function Example({
  onOpenChange,
  onDelete = () => undefined,
  contentProps = {},
  ...rootProps
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onDelete?: () => void;
  contentProps?: Record<string, unknown>;
}) {
  return (
    <>
      <button type="button">Before</button>
      <AlertDialog {...rootProps} {...(onOpenChange ? { onOpenChange } : {})}>
        <AlertDialogTrigger>Delete project</AlertDialogTrigger>
        <AlertDialogContent {...contentProps}>
          <AlertDialogIcon>
            <svg viewBox="0 0 20 20" />
          </AlertDialogIcon>
          <AlertDialogTitle>Delete this project?</AlertDialogTitle>
          <AlertDialogDescription>This removes its files for everyone.</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onDelete}>Delete forever</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

describeContract({
  slot: "alert-dialog",
  composable: false,
  root: () => document.querySelector<HTMLElement>('[data-slot="alert-dialog"]'),
  render: (props) => <Example defaultOpen contentProps={props} />,
});

describe("interaction", () => {
  // Intent: the alert dialog is the way Free users confirm, as the product owner chose.
  it("opens from the trigger as a named alert dialog with a description", async () => {
    render(<Example />);
    expect(screen.queryByRole("alertdialog")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Delete project" }));
    const dialog = await screen.findByRole("alertdialog", { name: "Delete this project?" });
    expect(dialog.dataset["slot"]).toBe("alert-dialog");
    expect(dialog.getAttribute("aria-describedby")).toBe(
      screen.getByText("This removes its files for everyone.").id,
    );
  });

  // Intent: the batch brief asks for Button's destructive look on the confirming button and its
  // bordered secondary look on Cancel.
  it("draws Cancel in Button's secondary look and the action in its destructive look", async () => {
    render(<Example defaultOpen />);
    const cancel = await screen.findByRole("button", { name: "Cancel" });
    const action = screen.getByRole("button", { name: "Delete forever" });
    expect(cancel.dataset["variant"]).toBe("secondary");
    expect(action.dataset["variant"]).toBe("destructive");
  });

  it("uses the element a caller renders instead of the default look", async () => {
    render(
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogTitle>Archive the project?</AlertDialogTitle>
          <AlertDialogCancel render={<Button variant="ghost" />}>Not now</AlertDialogCancel>
          <AlertDialogAction render={<Button variant="primary" />}>Archive</AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>,
    );
    const cancel = await screen.findByRole("button", { name: "Not now" });
    expect(cancel.dataset["variant"]).toBe("ghost");
    expect(screen.getByRole("button", { name: "Archive" }).dataset["variant"]).toBe("primary");
  });

  it("keeps the icon tile out of the accessibility tree, so the title alone names the dialog", async () => {
    render(<Example defaultOpen />);
    const dialog = await screen.findByRole("alertdialog", { name: "Delete this project?" });
    const icon = dialog.querySelector<HTMLElement>('[data-slot="alert-dialog-icon"]');
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
    expect(icon?.dataset["tone"]).toBe("danger");
  });

  it("runs the confirming action once and closes", async () => {
    const onDelete = vi.fn();
    render(<Example defaultOpen onDelete={onDelete} />);
    await userEvent.click(await screen.findByRole("button", { name: "Delete forever" }));
    expect(onDelete).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });

  it("closes from Cancel without running the action", async () => {
    const onDelete = vi.fn();
    render(<Example defaultOpen onDelete={onDelete} />);
    await userEvent.click(await screen.findByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("has no corner close button", async () => {
    render(<Example defaultOpen />);
    await screen.findByRole("alertdialog");
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });

  it("stays open when the backdrop is pressed", async () => {
    render(<Example defaultOpen />);
    await screen.findByRole("alertdialog");
    await userEvent.click(document.querySelector('[data-slot="alert-dialog-backdrop"]')!);
    expect(screen.getByRole("alertdialog")).toBeTruthy();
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
    await userEvent.click(screen.getByRole("button", { name: "Delete project" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    await userEvent.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("stays open when the parent does not accept the change", async () => {
    render(<Example open onOpenChange={() => undefined} />);
    await userEvent.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("alertdialog")).toBeTruthy();
  });

  it("forwards a caller ref on Cancel while still taking focus first", async () => {
    let seen: HTMLElement | null = null;
    render(
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogTitle>Sure?</AlertDialogTitle>
          <AlertDialogCancel ref={(node) => void (seen = node)}>No</AlertDialogCancel>
          <AlertDialogAction>Yes</AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>,
    );
    const no = await screen.findByRole("button", { name: "No" });
    expect(seen).toBe(no);
    await waitFor(() => expect(document.activeElement).toBe(no));
  });
});

describe("keyboard", () => {
  // Intent: "Cancel takes focus first".
  it("puts focus on Cancel when it opens, even with Delete before it in the page", async () => {
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Delete project" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const cancel = await screen.findByRole("button", { name: "Cancel" });
    await waitFor(() => expect(document.activeElement).toBe(cancel));
  });

  it("focuses Cancel first even when the confirming action comes earlier in the page order", async () => {
    render(
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogTitle>Sure?</AlertDialogTitle>
          <AlertDialogAction>Delete forever</AlertDialogAction>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>,
    );
    const cancel = await screen.findByRole("button", { name: "Cancel" });
    await waitFor(() => expect(document.activeElement).toBe(cancel));
  });

  it("lets a caller choose another element to focus first", async () => {
    render(
      <Example
        defaultOpen
        contentProps={{
          initialFocus: () =>
            document.querySelector<HTMLElement>('[data-slot="alert-dialog-action"]'),
        }}
      />,
    );
    const action = await screen.findByRole("button", { name: "Delete forever" });
    await waitFor(() => expect(document.activeElement).toBe(action));
  });

  it("presses the confirming action with Tab then Enter", async () => {
    const onDelete = vi.fn();
    render(<Example defaultOpen onDelete={onDelete} />);
    const cancel = await screen.findByRole("button", { name: "Cancel" });
    await waitFor(() => expect(document.activeElement).toBe(cancel));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Delete forever" }));
    await userEvent.keyboard("{Enter}");
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Delete project" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("alertdialog");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });

  it("keeps Tab inside the dialog", async () => {
    render(<Example defaultOpen />);
    const dialog = await screen.findByRole("alertdialog");
    for (let i = 0; i < 5; i += 1) {
      await userEvent.tab();
      await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    }
  });

  it("does not close on Escape when the parent refuses", async () => {
    render(<Example open onOpenChange={() => undefined} />);
    await screen.findByRole("alertdialog");
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("alertdialog")).toBeTruthy();
  });
});

describe("axe", () => {
  it("has no violations while open", async () => {
    render(<Example defaultOpen />);
    await screen.findByRole("alertdialog");
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("flags an alert dialog without a title, proving the check can fail", async () => {
    render(
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <p>No title here</p>
        </AlertDialogContent>
      </AlertDialog>,
    );
    await screen.findByRole("alertdialog");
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
          <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger>Open</AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogTitle>Settings</AlertDialogTitle>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </>
    );
  }
  render(<Controlled />);
  await userEvent.setup().click(screen.getByRole("button", { name: "Elsewhere" }));
  await waitFor(() =>
    expect(
      document.querySelector('[data-slot="alert-dialog-viewport"]')?.getAttribute("data-surface"),
    ).toBe("glass"),
  );
});
