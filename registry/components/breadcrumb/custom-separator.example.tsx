import { Breadcrumb } from "./breadcrumb";

export function Example() {
  return (
    <Breadcrumb
      separator="/"
      items={[
        { label: "Shop", href: "#shop" },
        { label: "Kitchen", href: "#kitchen" },
        { label: "Cast iron pan" },
      ]}
    />
  );
}
