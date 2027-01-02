import { Lines, Panel } from "../../covers/kit";
import { OnThisPage } from "./on-this-page";

export const coverWidth = 448;
export const drawingPart = '[data-slot="on-this-page-link"][aria-current]';

export function Cover() {
  return (
    <Panel className="flex w-[360px] gap-7 p-5">
      <div className="grow">
        <Lines widths={["58%"]} bar="h-3.5" />
        <Lines className="mt-5" widths={["100%", "92%", "97%", "88%", "95%", "60%"]} />
      </div>
      <OnThisPage
        className="shrink-0"
        defaultValue="options"
        items={[
          { id: "overview", label: "Overview" },
          { id: "setup", label: "Setup" },
          { id: "options", label: "Options", level: 2 },
          { id: "help", label: "Help" },
        ]}
      />
    </Panel>
  );
}
