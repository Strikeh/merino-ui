import { ResizablePanel, ResizablePanels } from "./resizable-panels";

export function FilesAndEditor() {
  return (
    <div className="h-72 rounded-card border border-hairline">
      <ResizablePanels defaultSizes={[30, 70]}>
        <ResizablePanel label="Files" minSize={15} className="p-4">
          Files
        </ResizablePanel>
        <ResizablePanel label="Editor" minSize={30} className="p-4">
          Editor
        </ResizablePanel>
      </ResizablePanels>
    </div>
  );
}
