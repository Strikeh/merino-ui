import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Example as SnapExample } from "./snap-points.example";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
  type DrawerSide,
} from "./drawer";

function Example({
  onOpenChange,
  side,
  contentProps = {},
  ...rootProps
}: {
  open?: boolean;
  defaultOpen?: boolean;
  modal?: boolean;
  side?: DrawerSide;
  onOpenChange?: (open: boolean) => void;
  contentProps?: Record<string, unknown>;
}) {
  return (
    <Drawer {...rootProps} {...(side ? { side } : {})} {...(onOpenChange ? { onOpenChange } : {})}>
      <DrawerTrigger>Open filters</DrawerTrigger>
      <DrawerContent {...contentProps}>
        <DrawerTitle>Filters</DrawerTitle>
        <DrawerDescription>Narrow the list.</DrawerDescription>
        <input aria-label="Owner" />
        <DrawerFooter>
          <DrawerClose>Cancel</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

describeContract({
  slot: "drawer",
  composable: false,
  root: () => document.querySelector<HTMLElement>('[data-slot="drawer"]'),
  render: (props) => <Example defaultOpen contentProps={props} />,
});

describe("interaction", () => {
  it("opens from the trigger as a named dialog and closes from Cancel", async () => {
    render(<Example />);
    expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Open filters" }));
    const drawer = await screen.findByRole("dialog", { name: "Filters" });
    expect(drawer.dataset["slot"]).toBe("drawer");
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("slides in from the right unless a side is given", async () => {
    const { unmount } = render(<Example defaultOpen />);
    expect((await screen.findByRole("dialog")).dataset["side"]).toBe("right");
    unmount();
    render(<Example defaultOpen side="bottom" />);
    expect((await screen.findByRole("dialog")).dataset["side"]).toBe("bottom");
  });

  it("closes from the corner button and can omit it", async () => {
    const { unmount } = render(<Example defaultOpen />);
    await userEvent.click(await screen.findByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    unmount();
    render(<Example defaultOpen contentProps={{ showClose: false }} />);
    await screen.findByRole("dialog");
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });

  // Intent: `modal` false leaves the page interactive, so nothing dims it; the default keeps its scrim.
  it("draws a scrim behind the panel unless modal is false", async () => {
    const { unmount } = render(<Example defaultOpen />);
    await screen.findByRole("dialog");
    expect(document.querySelectorAll('[data-slot="drawer-backdrop"]')).toHaveLength(1);
    unmount();
    render(<Example defaultOpen modal={false} />);
    await screen.findByRole("dialog");
    expect(document.querySelectorAll('[data-slot="drawer-backdrop"]')).toHaveLength(0);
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
    await userEvent.click(screen.getByRole("button", { name: "Open filters" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    await userEvent.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("stays open when the parent does not accept the change", async () => {
    render(<Example open onOpenChange={() => undefined} />);
    await userEvent.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
  });
});

describe("snap points", () => {
  // Intent: Drawer gains snap points for a bottom sheet; its existing defaults stay.
  it("leaves a drawer without snap points unsnapped, whatever its side", async () => {
    const { unmount } = render(<Example defaultOpen side="bottom" />);
    const plain = await screen.findByRole("dialog");
    expect(plain.hasAttribute("data-snapped")).toBe(false);
    expect(document.querySelector('[data-slot="drawer-grabber"]')).toBeNull();
    unmount();
    render(
      <Drawer defaultOpen side="right" snapPoints={["20rem", 1]}>
        <DrawerContent>
          <DrawerTitle>Filters</DrawerTitle>
        </DrawerContent>
      </Drawer>,
    );
    expect((await screen.findByRole("dialog")).hasAttribute("data-snapped")).toBe(false);
  });

  it("marks a bottom sheet with snap points and shows a grabber", async () => {
    render(
      <Drawer defaultOpen side="bottom" snapPoints={["20rem", 1]}>
        <DrawerContent>
          <DrawerTitle>Orders</DrawerTitle>
        </DrawerContent>
      </Drawer>,
    );
    const sheet = await screen.findByRole("dialog", { name: "Orders" });
    expect(sheet.hasAttribute("data-snapped")).toBe(true);
    expect(
      document.querySelector('[data-slot="drawer-grabber"]')?.getAttribute("aria-hidden"),
    ).toBe("true");
  });

  it("moves the sheet between part and full height when a button sets the snap point", async () => {
    render(<SnapExample />);
    await userEvent.click(screen.getByRole("button", { name: "Open orders" }));
    const sheet = await screen.findByRole("dialog", { name: "Today's orders" });
    expect(sheet.hasAttribute("data-expanded")).toBe(false);
    await userEvent.click(await screen.findByRole("button", { name: "Show all" }));
    await waitFor(() => expect(sheet.hasAttribute("data-expanded")).toBe(true));
    await userEvent.click(screen.getByRole("button", { name: "Show less" }));
    await waitFor(() => expect(sheet.hasAttribute("data-expanded")).toBe(false));
  });
});

describe("keyboard", () => {
  it("moves focus in on open and returns it to the trigger on Escape", async () => {
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Open filters" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const drawer = await screen.findByRole("dialog");
    await waitFor(() => expect(drawer.contains(document.activeElement)).toBe(true));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });

  it("keeps Tab inside the drawer", async () => {
    render(<Example defaultOpen />);
    const drawer = await screen.findByRole("dialog");
    for (let i = 0; i < 6; i += 1) {
      await userEvent.tab();
      await waitFor(() => expect(drawer.contains(document.activeElement)).toBe(true));
    }
  });
});

describe("axe", () => {
  it("has no violations while open", async () => {
    render(<Example defaultOpen />);
    await screen.findByRole("dialog");
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("flags a drawer without a title, proving the check can fail", async () => {
    render(
      <Drawer defaultOpen>
        <DrawerContent showClose={false}>
          <p>No title here</p>
        </DrawerContent>
      </Drawer>,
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
          <Drawer open={open} onOpenChange={setOpen}>
            <DrawerTrigger>Open</DrawerTrigger>
            <DrawerContent>
              <DrawerTitle>Settings</DrawerTitle>
            </DrawerContent>
          </Drawer>
        </div>
      </>
    );
  }
  render(<Controlled />);
  await userEvent.setup().click(screen.getByRole("button", { name: "Elsewhere" }));
  await waitFor(() =>
    expect(
      document.querySelector('[data-slot="drawer-viewport"]')?.getAttribute("data-surface"),
    ).toBe("glass"),
  );
});
