import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuPanelLink,
  NavigationMenuTrigger,
} from "./navigation-menu";

export const coverWidth = 416;

export function Cover() {
  return (
    <div className="me-5 self-start pt-10">
      <NavigationMenu aria-label="Main" defaultValue="products">
        <NavigationMenuItem>
          <NavigationMenuLink href="#">Customers</NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem value="products">
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuPanelLink
              href="#"
              title="Invoicing"
              description="Send invoices on time."
              active
            />
            <NavigationMenuPanelLink href="#" title="Expenses" description="Collect receipts." />
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#">Pricing</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenu>
    </div>
  );
}
