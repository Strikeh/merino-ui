import { ResizablePanel, ResizablePanels } from "./resizable-panels";

export function Example() {
  return (
    <div className="h-64 max-w-md overflow-hidden rounded-card border border-hairline text-ui-sm">
      <ResizablePanels orientation="vertical" defaultSizes={[55, 25, 20]}>
        <ResizablePanel label="Query" minSize={15} className="p-3">
          select * from orders
        </ResizablePanel>
        <ResizablePanel label="Results" minSize={15} className="p-3">
          42 rows
        </ResizablePanel>
        <ResizablePanel label="History" minSize={10} className="p-3">
          Last run 2 minutes ago
        </ResizablePanel>
      </ResizablePanels>
    </div>
  );
}
