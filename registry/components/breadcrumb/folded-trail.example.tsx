import { Breadcrumb } from "./breadcrumb";

export function Example() {
  return (
    <Breadcrumb
      items={[
        { label: "Documents", href: "#documents" },
        { label: "Clients", href: "#clients" },
        { label: "Northwind", href: "#northwind" },
        { label: "2026", href: "#2026" },
        { label: "Contracts", href: "#contracts" },
        { label: "Renewal draft" },
      ]}
      maxItems={4}
    />
  );
}
