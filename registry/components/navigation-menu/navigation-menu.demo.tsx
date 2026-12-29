import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuPanelLink,
  NavigationMenuTrigger,
} from "./navigation-menu";

/** `open` starts the Products panel open, so a snapshot can capture it. */
export function Demo({ open }: { open?: boolean }) {
  return (
    <div className="flex min-h-96 flex-col gap-6">
      <NavigationMenu aria-label="Main" defaultValue={open === true ? "products" : null}>
        <NavigationMenuItem value="products">
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent columns={2}>
            <NavigationMenuPanelLink
              href="#invoicing"
              title="Invoicing"
              description="Send invoices and chase late payments."
            />
            <NavigationMenuPanelLink
              href="#expenses"
              title="Expenses"
              description="Collect receipts and approve claims."
            />
            <NavigationMenuPanelLink
              href="#payroll"
              title="Payroll"
              description="Run payroll in every country you hire in."
              active
            />
            <NavigationMenuPanelLink
              href="#reports"
              title="Reports"
              description="See cash flow and spend by team."
            />
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="resources">
          <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuPanelLink
              href="#guides"
              title="Guides"
              description="Step-by-step help for your first month."
            />
            <NavigationMenuPanelLink
              href="#changelog"
              title="Changelog"
              description="What shipped this week."
            />
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#pricing" active>
            Pricing
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#contact">Contact</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenu>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="navigation-menu-popup"]',
  hook: "--merino-dialog-shadow",
  property: "box-shadow",
  open: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="navigation-menu-trigger"]:focus' },
  { press: "Enter", expectVisible: '[data-slot="navigation-menu-popup"]' },
  { press: "Escape", expectHidden: '[data-slot="navigation-menu-popup"]' },
  { press: "ArrowRight", expectFocus: '[data-slot="navigation-menu-trigger"]:focus' },
];
