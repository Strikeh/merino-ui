"use client";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuPanelLink,
  NavigationMenuTrigger,
} from "./navigation-menu";

export function Example() {
  return (
    <div className="min-h-64">
      <NavigationMenu aria-label="Product areas">
        <NavigationMenuItem value="areas">
          <NavigationMenuTrigger>Areas</NavigationMenuTrigger>
          <NavigationMenuContent columns={2}>
            <NavigationMenuPanelLink
              href="#schedule"
              title="Schedule"
              description="Plan shifts for every site."
            />
            <NavigationMenuPanelLink
              href="#timesheets"
              title="Timesheets"
              description="Approve hours before payroll closes."
            />
            <NavigationMenuPanelLink
              href="#leave"
              title="Leave"
              description="Requests, balances and public holidays."
            />
            <NavigationMenuPanelLink
              href="#people"
              title="People"
              description="Contracts, documents and onboarding."
            />
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenu>
    </div>
  );
}
