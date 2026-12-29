"use client";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuPanelLink,
  NavigationMenuTrigger,
} from "./navigation-menu";

export function SiteNavigation() {
  return (
    <NavigationMenu aria-label="Main">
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
          />
        </NavigationMenuContent>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuLink href="/pricing">Pricing</NavigationMenuLink>
      </NavigationMenuItem>
    </NavigationMenu>
  );
}
