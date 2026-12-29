import { Breadcrumb } from "./breadcrumb";

export function Demo() {
  return (
    <div className="grid gap-8">
      <Breadcrumb
        aria-label="Project location"
        items={[
          { label: "Projects", href: "#projects" },
          { label: "Harbour redesign", href: "#harbour" },
          { label: "Brand assets" },
        ]}
      />
      <Breadcrumb
        aria-label="Document location"
        items={[
          { label: "Documents", href: "#documents" },
          { label: "Clients", href: "#clients" },
          { label: "Northwind", href: "#northwind" },
          { label: "2026", href: "#2026" },
          { label: "Contracts", href: "#contracts" },
          { label: "Renewal draft" },
        ]}
      />
      <Breadcrumb
        aria-label="Shop location"
        separator="/"
        items={[
          { label: "Shop", href: "#shop" },
          { label: "Kitchen", href: "#kitchen" },
          { label: "Cast iron pan" },
        ]}
      />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="breadcrumb-page"]',
  hook: "--merino-fg",
  property: "color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="breadcrumb-link"]:focus' },
  { press: "Tab", expectFocus: '[data-slot="breadcrumb-link"]:focus' },
  { press: "Tab", expectFocus: '[data-slot="breadcrumb-link"]:focus' },
];
