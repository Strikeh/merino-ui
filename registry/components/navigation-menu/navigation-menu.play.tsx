"use client";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuPanelLink,
  NavigationMenuTrigger,
} from "./navigation-menu";

const products = [
  { title: "Invoicing", description: "Send invoices and chase late payments." },
  { title: "Expenses", description: "Collect receipts and approve claims." },
];

type Values = Record<string, string | number | boolean>;

/** A two-item bar, changed by the settings panel. */
export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  return (
    // The panel opens downwards, so the bar stands high enough to leave it room.
    <div className="flex h-64 w-full justify-center">
      <NavigationMenu
        aria-label="Main"
        value={values.value === "products" ? "products" : null}
        onValueChange={(value) => onChange("value", value === "products")}
      >
        <NavigationMenuItem value="products">
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent columns={values.columns === 2 ? 2 : 1}>
            {products.map((product) => (
              <NavigationMenuPanelLink
                key={product.title}
                href={`#${product.title.toLowerCase()}`}
                title={product.title}
                description={product.description}
              />
            ))}
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#pricing">Pricing</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenu>
    </div>
  );
}

export function snippet() {
  return { within: { NavigationMenuContent: "NavigationMenuItem" }, children: "…" };
}
