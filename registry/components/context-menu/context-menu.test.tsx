import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./context-menu";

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
      <ContextMenu {...rootProps} {...(onOpenChange ? { onOpenChange } : {})}>
        <ContextMenuTrigger>Quarterly report.pdf</ContextMenuTrigger>
        <ContextMenuContent {...contentProps}>
          <ContextMenuGroup>
            <ContextMenuLabel>File</ContextMenuLabel>
            <ContextMenuItem icon={<svg data-testid="icon" />} shortcut="Mod R" onClick={onRename}>
              Rename
            </ContextMenuItem>
            <ContextMenuItem disabled>Archive</ContextMenuItem>
            <ContextMenuItem>Duplicate</ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuItem tone="danger">Delete file</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </>
  );
}

const openAt = (name: string) =>
  fireEvent.contextMenu(screen.getByText(name), { clientX: 40, clientY: 30 });

describeContract({
  slot: "context-menu",
  composable: false,
  root: () => document.querySelector<HTMLElement>('[data-slot="context-menu"]'),
  render: (props) => <Example defaultOpen contentProps={props} />,
});

describe("interaction", () => {
  // Intent: opens on right-click, with the dropdown menu's item parts.
  it("opens on right click as a menu and runs the pressed item, then closes", async () => {
    const onRename = vi.fn();
    render(<Example onRename={onRename} />);
    expect(screen.queryByRole("menu")).toBeNull();
    openAt("Quarterly report.pdf");
    const menu = await screen.findByRole("menu");
    expect(menu.dataset["slot"]).toBe("context-menu");
    await userEvent.click(screen.getByRole("menuitem", { name: /Rename/ }));
    expect(onRename).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("does not open on a plain left click", async () => {
    render(<Example />);
    await userEvent.click(screen.getByText("Quarterly report.pdf"));
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("shows an icon and a shortcut hint, and marks danger and disabled items", async () => {
    render(<Example defaultOpen />);
    const rename = await screen.findByRole("menuitem", { name: /Rename/ });
    expect(rename.querySelector('[data-testid="icon"]')).not.toBeNull();
    expect(rename.querySelector('[data-slot="dropdown-menu-shortcut"]')?.textContent).toBe(
      "Ctrl R",
    );
    expect(screen.getByRole("menuitem", { name: "Delete file" }).dataset["tone"]).toBe("danger");
    expect(screen.getByRole("menuitem", { name: "Archive" }).getAttribute("aria-disabled")).toBe(
      "true",
    );
    expect(rename.dataset["slot"]).toBe("context-menu-item");
  });

  it("does not run a disabled item", async () => {
    const onClick = vi.fn();
    render(
      <ContextMenu defaultOpen>
        <ContextMenuTrigger>Area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem disabled onClick={onClick}>
            Archive
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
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
    openAt("Quarterly report.pdf");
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

  it("toggles a checkbox item and selects one radio item, keeping the menu open", async () => {
    const onValueChange = vi.fn();
    render(
      <ContextMenu defaultOpen>
        <ContextMenuTrigger>Canvas</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuCheckboxItem defaultChecked>Grid</ContextMenuCheckboxItem>
          <ContextMenuRadioGroup defaultValue="100" onValueChange={onValueChange}>
            <ContextMenuRadioItem value="100">100%</ContextMenuRadioItem>
            <ContextMenuRadioItem value="200">200%</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenuContent>
      </ContextMenu>,
    );
    const grid = await screen.findByRole("menuitemcheckbox", { name: "Grid" });
    expect(grid.getAttribute("aria-checked")).toBe("true");
    await userEvent.click(grid);
    expect(grid.getAttribute("aria-checked")).toBe("false");
    const big = screen.getByRole("menuitemradio", { name: "200%" });
    await userEvent.click(big);
    expect(onValueChange).toHaveBeenCalledWith("200");
    expect(big.getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("menu")).toBeTruthy();
  });
});

describe("keyboard", () => {
  // Browsers fire `contextmenu` at the focused element for the context-menu key and Shift+F10,
  // and user-event cannot press those keys, so the event stands in for the key here. The real
  // keys are walked in Chromium by the keyboardPath in the demo.
  it("reaches the trigger with Tab and opens from the keyboard's context-menu event", async () => {
    render(<Example />);
    await userEvent.tab();
    await userEvent.tab();
    const trigger = screen.getByText("Quarterly report.pdf");
    expect(document.activeElement).toBe(trigger);
    fireEvent.contextMenu(trigger);
    await screen.findByRole("menu");
  });

  it("walks items with the arrow keys, Home and End, and returns focus on Escape", async () => {
    render(<Example />);
    const trigger = screen.getByText("Quarterly report.pdf");
    trigger.focus();
    fireEvent.contextMenu(trigger);
    await screen.findByRole("menu");
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: /Rename/ })),
    );
    await userEvent.keyboard("{End}");
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Delete file" })),
    );
    await userEvent.keyboard("{Home}");
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: /Rename/ })),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });

  it("activates the focused item with Enter", async () => {
    const onRename = vi.fn();
    render(<Example onRename={onRename} />);
    const trigger = screen.getByText("Quarterly report.pdf");
    trigger.focus();
    fireEvent.contextMenu(trigger);
    await screen.findByRole("menu");
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{Enter}");
    expect(onRename).toHaveBeenCalledTimes(1);
  });

  it("opens a nested menu with ArrowRight and closes it with ArrowLeft", async () => {
    render(
      <ContextMenu defaultOpen>
        <ContextMenuTrigger>Area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuSub>
            <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem>Archive</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>,
    );
    const sub = await screen.findByRole("menuitem", { name: "Move to" });
    sub.focus();
    await userEvent.keyboard("{ArrowRight}");
    await screen.findByRole("menuitem", { name: "Archive" });
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(screen.queryByRole("menuitem", { name: "Archive" })).toBeNull());
    expect(sub.dataset["slot"]).toBe("context-menu-sub-trigger");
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
      <ContextMenu defaultOpen>
        <ContextMenuTrigger aria-label="File, right click for actions">Report</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuGroup>
            <ContextMenuLabel>File</ContextMenuLabel>
            <ContextMenuItem shortcut="Mod D">Duplicate</ContextMenuItem>
            <ContextMenuItem disabled>Archive</ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuCheckboxItem defaultChecked>Pin</ContextMenuCheckboxItem>
          <ContextMenuRadioGroup defaultValue="a">
            <ContextMenuRadioItem value="a">A</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
          <ContextMenuItem tone="danger">Delete</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    await screen.findByRole("menu");
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("flags a menu item without a name, proving the check can fail", async () => {
    render(
      <ContextMenu defaultOpen>
        <ContextMenuTrigger>Report</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>{null}</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    await screen.findByRole("menu");
    expect((await axeViolations(document.body)).join()).toContain("aria-");
  });
});

// Intent: the approved goal "menus, dialogs and tooltips that portal out take the surface of where they
// open". A submenu opens from its own item, not from the area that opened the menu.
it("gives a submenu the surface of its item, not of the menu's trigger", async () => {
  render(
    <div data-surface="glass">
      <ContextMenu>
        <ContextMenuTrigger>Report</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuSub>
            <ContextMenuSubTrigger data-surface="solid">Move to</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem>Archive</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>
    </div>,
  );
  openAt("Report");
  const item = await screen.findByRole("menuitem", { name: "Move to" });
  item.focus();
  await userEvent.setup().keyboard("{ArrowRight}");
  const archive = await screen.findByRole("menuitem", { name: "Archive" });
  const surfaceOf = (el: Element) =>
    el.closest('[data-slot="context-menu-positioner"]')?.getAttribute("data-surface");
  // A popup in <body> with no attribute is solid.
  expect([surfaceOf(item), surfaceOf(archive)]).toEqual(["glass", null]);
});
