"use client";

import { useState } from "react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuPanelLink,
  NavigationMenuTrigger,
} from "./navigation-menu";

export function Example() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="grid min-h-64 content-start gap-3">
      <NavigationMenu aria-label="Docs" value={open} onValueChange={setOpen}>
        <NavigationMenuItem value="guides">
          <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuPanelLink
              href="#start"
              title="Getting started"
              description="Install, sign in and send your first invoice."
            />
            <NavigationMenuPanelLink
              href="#teams"
              title="Working in a team"
              description="Roles, approvals and shared templates."
            />
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenu>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        Open panel: {open ?? "none"}
      </p>
    </div>
  );
}
