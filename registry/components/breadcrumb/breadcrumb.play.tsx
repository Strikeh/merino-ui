import { Breadcrumb } from "./breadcrumb";

const steps = ["Documents", "Clients", "Northwind", "2026", "Contracts"];

type Values = Record<string, string | number | boolean>;

/** The one trail the settings panel changes. */
export function Play({ values }: { values: Values }) {
  return (
    <Breadcrumb
      aria-label="Document location"
      maxItems={Number(values.maxItems)}
      items={[
        ...steps.map((label) => ({ label, href: `#${label.toLowerCase()}` })),
        { label: "Renewal draft" },
      ]}
    />
  );
}

export function snippet() {
  return { props: ["items={items}"] };
}
