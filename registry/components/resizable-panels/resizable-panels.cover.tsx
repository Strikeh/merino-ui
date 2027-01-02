import { Icon, Lines, Page } from "../../covers/kit";
import { ResizablePanel, ResizablePanels } from "./resizable-panels";

export const coverWidth = 480;
export const drawingPart = '[data-slot="resizable-panel"][data-index="0"]';

export function Cover() {
  return (
    <Page className="h-[184px] w-[396px]">
      <ResizablePanels defaultSizes={[36, 64]}>
        <ResizablePanel label="Files" className="grid content-start gap-2.5 bg-surface p-4">
          {["Cover", "Offer", "Terms", "Budget"].map((name) => (
            <span key={name} className="flex items-center gap-2 text-ui-sm text-fg-muted">
              <Icon name="file" />
              {name}
            </span>
          ))}
        </ResizablePanel>
        <ResizablePanel label="Page" className="bg-surface-raised p-5">
          <Lines widths={["46%"]} bar="h-3.5" />
          <Lines className="mt-5" widths={["100%", "92%", "97%", "88%", "54%"]} />
        </ResizablePanel>
      </ResizablePanels>
    </Page>
  );
}
