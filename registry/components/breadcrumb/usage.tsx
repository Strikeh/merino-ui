import { Breadcrumb } from "./breadcrumb";

export function ProjectTrail() {
  return (
    <Breadcrumb
      items={[
        { label: "Projects", href: "/projects" },
        { label: "Harbour redesign", href: "/projects/harbour" },
        { label: "Brand assets" },
      ]}
    />
  );
}
