import { ResizablePanel, ResizablePanels } from "./resizable-panels";

export function Example() {
  return (
    <div className="h-56 w-full overflow-hidden rounded-card border border-hairline bg-surface text-ui-sm">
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
  );
}
