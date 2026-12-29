"use client";

import { Badge } from "../badge/badge";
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
      <NavigationMenu aria-label="Tools">
        <NavigationMenuItem value="tools">
          <NavigationMenuTrigger>Tools</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuPanelLink
              href="#bank"
              title={
                <span className="flex items-center gap-2">
                  Bank import <Badge tone="accent">New</Badge>
                </span>
              }
              description="Match payments to open invoices."
            />
            <NavigationMenuPanelLink
              href="#api"
              title={
                <span className="flex items-center gap-2">
                  API <Badge variant="outline">Beta</Badge>
                </span>
              }
              description="Create invoices from your own system."
            />
            <NavigationMenuPanelLink
              href="#exports"
              title="Exports"
              description="Send a quarter to your accountant."
            />
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenu>
    </div>
  );
}
