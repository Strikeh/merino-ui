import { Panel } from "../../covers/kit";
import { Breadcrumb } from "./breadcrumb";

export const coverWidth = 352;

export function Cover() {
  return (
    <Panel className="rounded-full px-4 py-2.5">
      <Breadcrumb
        items={[
          { label: "Projects", href: "#" },
          { label: "Harbour", href: "#" },
          { label: "Brand assets" },
        ]}
      />
    </Panel>
  );
}
