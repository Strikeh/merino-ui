import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract, describeHandOver } from "../../contract/harness";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu";

function Example({
  onOpenChange,
  contentProps = {},
  onRename = () => undefined,
  ...rootProps
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  contentProps?: Record<string, unknown>;
  onRename?: () => void;
}) {
  return (
    <>
      <button type="button">Outside</button>
      <DropdownMenu {...rootProps} {...(onOpenChange ? { onOpenChange } : {})}>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent {...contentProps}>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Project</DropdownMenuLabel>
            <DropdownMenuItem onClick={onRename}>Rename</DropdownMenuItem>
            <DropdownMenuItem disabled>Archive</DropdownMenuItem>
            <DropdownMenuItem>Duplicate</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger">Delete project</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

describeContract({
  slot: "dropdown-menu",
  composable: false,
  root: () => document.querySelector<HTMLElement>('[data-slot="dropdown-menu"]'),
  render: (props) => <Example defaultOpen contentProps={props} />,
});

describe("interaction", () => {
  it("opens from the trigger as a menu and runs the pressed item, then closes", async () => {
    const onRename = vi.fn();
    render(<Example onRename={onRename} />);
    expect(screen.queryByRole("menu")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    const menu = await screen.findByRole("menu");
    expect(menu.dataset["slot"]).toBe("dropdown-menu");
    await userEvent.click(screen.getByRole("menuitem", { name: "Rename" }));
    expect(onRename).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("marks a destructive item with its tone and a disabled item as disabled", async () => {
    render(<Example defaultOpen />);
    expect((await screen.findByRole("menuitem", { name: "Delete project" })).dataset["tone"]).toBe(
      "danger",
    );
    expect(screen.getByRole("menuitem", { name: "Archive" }).getAttribute("aria-disabled")).toBe(
      "true",
    );
  });

  it("does not run a disabled item", async () => {
    const onClick = vi.fn();
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem disabled onClick={onClick}>
            Archive
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await userEvent.click(await screen.findByRole("menuitem", { name: "Archive" }));
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole("menu")).toBeTruthy();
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
    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    await screen.findByRole("menu");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    await userEvent.click(screen.getByRole("menuitem", { name: "Duplicate" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("stays open when the parent does not accept the change", async () => {
    render(<Example open onOpenChange={() => undefined} />);
    await userEvent.click(await screen.findByRole("menuitem", { name: "Duplicate" }));
    expect(screen.getByRole("menu")).toBeTruthy();
  });

  it("toggles a checkbox item controlled and uncontrolled, keeping the menu open", async () => {
    const onCheckedChange = vi.fn();
    function Both() {
      const [on, setOn] = useState(false);
      return (
        <DropdownMenu defaultOpen>
          <DropdownMenuTrigger>View</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuCheckboxItem
              checked={on}
              onCheckedChange={(next) => {
                onCheckedChange(next);
                setOn(next);
              }}
            >
              Show hidden files
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem defaultChecked>Show sidebar</DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }
    render(<Both />);
    const hidden = await screen.findByRole("menuitemcheckbox", { name: "Show hidden files" });
    await userEvent.click(hidden);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(hidden.getAttribute("aria-checked")).toBe("true");
    const sidebar = screen.getByRole("menuitemcheckbox", { name: "Show sidebar" });
    expect(sidebar.getAttribute("aria-checked")).toBe("true");
    await userEvent.click(sidebar);
    expect(sidebar.getAttribute("aria-checked")).toBe("false");
    expect(screen.getByRole("menu")).toBeTruthy();
  });

  it("selects one radio item at a time and reports the value as a string", async () => {
    const onValueChange = vi.fn();
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>Sort</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup defaultValue="recent" onValueChange={onValueChange}>
            <DropdownMenuRadioItem value="recent">Most recent</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    const name = await screen.findByRole("menuitemradio", { name: "Name" });
    await userEvent.click(name);
    expect(onValueChange).toHaveBeenCalledWith("name");
    expect(name.getAttribute("aria-checked")).toBe("true");
    expect(
      screen.getByRole("menuitemradio", { name: "Most recent" }).getAttribute("aria-checked"),
    ).toBe("false");
  });

  it("shows a shortcut hint beside the label", async () => {
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem shortcut="Mod D">Duplicate</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    const item = await screen.findByRole("menuitem");
    expect(item.querySelector('[data-slot="dropdown-menu-shortcut"]')?.textContent).toBe("Ctrl D");
  });
});

// Intent: "menus, dialogs and tooltips that portal out take the surface of where they open", also
// where controls on different surfaces share one menu that is not modal and hand it over while open.
describeHandOver({
  delay: "no",
  render: (second) => (
    <>
      <DropdownMenu modal={false}>
        <div data-surface="solid">
          <DropdownMenuTrigger>First</DropdownMenuTrigger>
        </div>
        <div data-surface="glass" data-glass="dense">
          {second ? <DropdownMenuTrigger>Second</DropdownMenuTrigger> : null}
        </div>
        <DropdownMenuContent aria-label="Shared">
          <DropdownMenuItem>Rename</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger>Other</DropdownMenuTrigger>
        <DropdownMenuContent aria-label="Unrelated">
          <DropdownMenuItem>Duplicate</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  ),
  role: "menu",
  positioner: "dropdown-menu-positioner",
  open: (control) => userEvent.click(control),
  close: (control) => userEvent.click(control),
});

describe("keyboard", () => {
  it("opens with Enter, walks items with the arrow keys, Home and End, and returns focus on Escape", async () => {
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Actions" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menu");
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Rename" })),
    );
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Archive" })),
    );
    await userEvent.keyboard("{End}");
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Delete project" })),
    );
    await userEvent.keyboard("{Home}");
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Rename" })),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });

  it("activates the focused item with Enter", async () => {
    const onRename = vi.fn();
    render(<Example onRename={onRename} />);
    screen.getByRole("button", { name: "Actions" }).focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menu");
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Rename" })),
    );
    await userEvent.keyboard("{Enter}");
    expect(onRename).toHaveBeenCalledTimes(1);
  });

  it("jumps to an item by typing its first letter", async () => {
    render(<Example />);
    screen.getByRole("button", { name: "Actions" }).focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menu");
    await userEvent.keyboard("d");
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Duplicate" })),
    );
  });

  it("opens a nested menu with ArrowRight and closes it with ArrowLeft", async () => {
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Sort by</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>Name</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    const sub = await screen.findByRole("menuitem", { name: "Sort by" });
    sub.focus();
    await userEvent.keyboard("{ArrowRight}");
    await screen.findByRole("menuitem", { name: "Name" });
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(screen.queryByRole("menuitem", { name: "Name" })).toBeNull());
    expect(sub.dataset["slot"]).toBe("dropdown-menu-sub-trigger");
  });

  it("does not close on Escape when the parent refuses", async () => {
    render(<Example open onOpenChange={() => undefined} />);
    await screen.findByRole("menu");
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("menu")).toBeTruthy();
  });
});

describe("axe", () => {
  it("has no violations while open with every item kind", async () => {
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Project</DropdownMenuLabel>
            <DropdownMenuItem shortcut="Mod D">Duplicate</DropdownMenuItem>
            <DropdownMenuItem disabled>Archive</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem defaultChecked>Pin</DropdownMenuCheckboxItem>
          <DropdownMenuRadioGroup defaultValue="a">
            <DropdownMenuRadioItem value="a">A</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>Name</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuItem tone="danger">Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await screen.findByRole("menu");
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("flags a menu item without a name, proving the check can fail", async () => {
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>{null}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await screen.findByRole("menu");
    expect((await axeViolations(document.body)).join()).toContain("aria-");
  });
});
