import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuPanelLink,
  NavigationMenuTrigger,
  type NavigationMenuProps,
} from "./navigation-menu";

function Example(props: Omit<NavigationMenuProps, "children">) {
  return (
    <NavigationMenu aria-label="Main" {...props}>
      <NavigationMenuItem value="products">
        <NavigationMenuTrigger>Products</NavigationMenuTrigger>
        <NavigationMenuContent>
          <NavigationMenuPanelLink
            href="/invoicing"
            title="Invoicing"
            description="Send invoices and chase late payments."
          />
          <NavigationMenuPanelLink
            href="/expenses"
            title="Expenses"
            description="Collect receipts and approve claims."
            active
          />
        </NavigationMenuContent>
      </NavigationMenuItem>
      <NavigationMenuItem value="resources">
        <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
        <NavigationMenuContent>
          <NavigationMenuPanelLink href="/guides" title="Guides" description="Step-by-step help." />
        </NavigationMenuContent>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuLink href="/pricing" active>
          Pricing
        </NavigationMenuLink>
      </NavigationMenuItem>
    </NavigationMenu>
  );
}

describeContract({
  slot: "navigation-menu",
  render: (props) => <Example {...props} />,
});

describe("interaction", () => {
  it("is a navigation landmark with its name, listing the row's entries", () => {
    render(<Example />);
    const nav = screen.queryByRole("navigation", { name: "Main" });
    expect(nav).toBeTruthy();
    expect(screen.getByRole("button", { name: "Products" }).getAttribute("aria-expanded")).toBe(
      "false",
    );
    expect(screen.getByRole("link", { name: "Pricing" }).getAttribute("href")).toBe("/pricing");
  });

  it("marks the active link as the current page", () => {
    render(<Example />);
    expect(screen.getByRole("link", { name: "Pricing" }).getAttribute("aria-current")).toBe("page");
  });

  it("opens a panel of links with their descriptions on click and closes it on a second click", async () => {
    render(<Example />);
    await userEvent.click(screen.getByRole("button", { name: "Products" }));
    const link = await screen.findByRole("link", { name: /Invoicing/ });
    expect(link.getAttribute("href")).toBe("/invoicing");
    expect(link.textContent).toContain("Send invoices and chase late payments.");
    expect(screen.getByRole("button", { name: "Products" }).getAttribute("aria-expanded")).toBe(
      "true",
    );
    expect(screen.getByRole("link", { name: /Expenses/ }).getAttribute("aria-current")).toBe(
      "page",
    );
    await userEvent.click(screen.getByRole("button", { name: "Products" }));
    await waitFor(() => expect(screen.queryByRole("link", { name: /Invoicing/ })).toBeNull());
  });

  it("opens on hover", async () => {
    render(<Example />);
    await userEvent.hover(screen.getByRole("button", { name: "Resources" }));
    expect(await screen.findByRole("link", { name: /Guides/ })).toBeTruthy();
  });

  it("starts with the item named by defaultValue open", async () => {
    render(<Example defaultValue="resources" />);
    expect(await screen.findByRole("link", { name: /Guides/ })).toBeTruthy();
  });

  it("reports the open item and stays on the parent's value until it changes (controlled)", async () => {
    const onValueChange = vi.fn();
    render(<Example value={null} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Products" }));
    expect(onValueChange).toHaveBeenCalledWith("products");
    expect(screen.queryByRole("link", { name: /Invoicing/ })).toBeNull();
  });

  it("follows a controlled value that the parent updates", async () => {
    function Controlled() {
      const [value, setValue] = useState<string | null>(null);
      return <Example value={value} onValueChange={setValue} />;
    }
    render(<Controlled />);
    await userEvent.click(screen.getByRole("button", { name: "Resources" }));
    expect(await screen.findByRole("link", { name: /Guides/ })).toBeTruthy();
  });

  it("exposes the part hooks", async () => {
    render(<Example defaultValue="products" />);
    await screen.findByRole("link", { name: /Invoicing/ });
    for (const slot of [
      "navigation-menu-list",
      "navigation-menu-item",
      "navigation-menu-trigger",
      "navigation-menu-popup",
      "navigation-menu-content",
      "navigation-menu-panel-link",
      "navigation-menu-link",
    ]) {
      expect(document.querySelector(`[data-slot="${slot}"]`), slot).not.toBeNull();
    }
  });
});

describe("keyboard", () => {
  it("moves between the row's entries with the arrow keys", async () => {
    render(<Example />);
    screen.getByRole("button", { name: "Products" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Resources" }));
  });

  // Intent: the panel is mounted on the page's body, where the direction can differ from the row's, and
  // its arrow keys follow its own. Three links, because with two both keys end on the other one.
  it("moves between a panel's links the way the panel reads, whatever the row's direction", async () => {
    render(
      <NavigationMenu aria-label="Main">
        <NavigationMenuItem>
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent dir="rtl">
            <NavigationMenuPanelLink href="/invoicing" title="Invoicing" />
            <NavigationMenuPanelLink href="/expenses" title="Expenses" />
            <NavigationMenuPanelLink href="/payroll" title="Payroll" />
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenu>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Products" }));
    (await screen.findByRole("link", { name: "Invoicing" })).focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Expenses" }));
  });

  it("opens a panel with Enter, moves into it with Tab and closes it with Escape", async () => {
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Products" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("link", { name: /Invoicing/ });
    await userEvent.tab();
    expect(document.activeElement?.getAttribute("href")).toBe("/invoicing");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("link", { name: /Invoicing/ })).toBeNull());
  });
});

describe("axe", () => {
  it("has no violations closed and with a panel open", async () => {
    const { container } = render(<Example />);
    expect(await axeViolations(container)).toEqual([]);
    await userEvent.click(screen.getByRole("button", { name: "Products" }));
    await screen.findByRole("link", { name: /Invoicing/ });
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("flags a panel link without a name, proving the check can fail", async () => {
    const { container } = render(
      <NavigationMenu aria-label="Main">
        <NavigationMenuItem>
          <NavigationMenuLink href="/empty" />
        </NavigationMenuItem>
      </NavigationMenu>,
    );
    expect((await axeViolations(container)).join()).toContain("link-name");
  });
});
