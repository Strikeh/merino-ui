"use client";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuPanelLink,
  NavigationMenuTrigger,
} from "./navigation-menu";

const links = [
  { title: "Invoicing", description: "Send invoices and chase late ones." },
  { title: "Expenses", description: "Collect receipts and approve claims." },
  { title: "Reports", description: "Cash flow and spend by team." },
];

export function Example() {
  return (
    <div className="min-h-64">
      <NavigationMenu aria-label="Site">
        <NavigationMenuItem value="product">
          <NavigationMenuTrigger>Product</NavigationMenuTrigger>
          {/* One panel with a lead link beside the list; under 640 px the lead sits on top. */}
          <NavigationMenuContent className="min-[40rem]:w-[min(34rem,calc(100vw-2rem))] min-[40rem]:grid-cols-[13rem_minmax(0,1fr)]">
            <NavigationMenuPanelLink
              href="#tour"
              title="Take the tour"
              description="Five minutes through a month of bookkeeping, from first quote to closed books."
              className="content-start border border-hairline bg-surface-sunken p-4"
            />
            <div className="grid content-start gap-1">
              {links.map(({ title, description }) => (
                <NavigationMenuPanelLink
                  key={title}
                  href={`#${title.toLowerCase()}`}
                  title={title}
                  description={description}
                />
              ))}
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenu>
    </div>
  );
}
