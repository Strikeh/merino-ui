import { ResizablePanel, ResizablePanels } from "./resizable-panels";

export function Demo() {
  return (
    <div className="grid max-w-3xl gap-8 text-ui-sm">
      <div className="h-56 overflow-hidden rounded-card border border-hairline">
        <ResizablePanels defaultSizes={[25, 45, 30]} aria-label="Mailbox">
          <ResizablePanel label="Folders" minSize={15} className="p-3">
            <p className="font-(--merino-weight-medium)">Folders</p>
            <p className="text-fg-muted">Inbox, Sent and Archive.</p>
          </ResizablePanel>
          <ResizablePanel label="Messages" minSize={20} className="p-3">
            <p className="font-(--merino-weight-medium)">Messages</p>
            <p className="text-fg-muted">Invoice 4821 from Harbour Coffee.</p>
          </ResizablePanel>
          <ResizablePanel label="Preview" minSize={20} className="p-3">
            <p className="font-(--merino-weight-medium)">Preview</p>
            <p className="text-fg-muted">Thanks for your order of two roasts.</p>
          </ResizablePanel>
        </ResizablePanels>
      </div>
      <div className="h-56 overflow-hidden rounded-card border border-hairline">
        <ResizablePanels orientation="vertical" defaultSizes={[60, 40]}>
          <ResizablePanel label="Editor" minSize={20} className="p-3">
            <p className="font-(--merino-weight-medium)">Editor</p>
            <p className="text-fg-muted">report.md</p>
          </ResizablePanel>
          <ResizablePanel label="Console" minSize={20} className="p-3">
            <p className="font-(--merino-weight-medium)">Console</p>
            <p className="text-fg-muted">Build finished in 2.1 seconds.</p>
          </ResizablePanel>
        </ResizablePanels>
      </div>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="resizable-panel"][data-index="1"]',
  hook: "--merino-hairline",
  property: "border-inline-start-color",
};

const firstHandle = '[data-slot="resizable-handle-thumb"] input';

export const keyboardPath = [
  { press: "Tab", expectFocus: firstHandle },
  {
    press: "ArrowRight",
    expectAttr: { selector: firstHandle, name: "aria-valuenow", value: "26" },
  },
  { press: "Home", expectAttr: { selector: firstHandle, name: "aria-valuenow", value: "15" } },
];
