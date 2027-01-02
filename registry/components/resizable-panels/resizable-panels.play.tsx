import { ResizablePanel, ResizablePanels } from "./resizable-panels";

type Values = Record<string, string | number | boolean>;

/** The one split view the settings panel changes. */
export function Play({ values }: { values: Values }) {
  const orientation = values.orientation === "vertical" ? "vertical" : "horizontal";
  return (
    <div className="h-56 w-full max-w-md overflow-hidden rounded-card border border-hairline bg-surface text-ui-sm">
      <ResizablePanels key={orientation} orientation={orientation} defaultSizes={[40, 60]}>
        <ResizablePanel label="Messages" minSize={20} className="p-3">
          <p className="font-(--merino-weight-medium)">Messages</p>
          <p className="text-fg-muted">Invoice 4821</p>
        </ResizablePanel>
        <ResizablePanel label="Preview" minSize={20} className="p-3">
          <p className="font-(--merino-weight-medium)">Preview</p>
          <p className="text-fg-muted">Thanks for your order.</p>
        </ResizablePanel>
      </ResizablePanels>
    </div>
  );
}

export function snippet() {
  return { children: "…" };
}
