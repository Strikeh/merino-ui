import { TreeItem, TreeView } from "./tree-view";

function LockIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="round"
    >
      <path d="M3.5 7h9v6.5h-9zM5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
    </svg>
  );
}

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-3">
      <TreeView aria-label="Shared drive" defaultValue="brand">
        <TreeItem label="Marketing" defaultOpen>
          <TreeItem value="brand" label="Brand guide.pdf" />
          <TreeItem value="plan" label="Launch plan.docx" />
        </TreeItem>
        {/* A disabled folder stays in the list, so people can see it exists. */}
        <TreeItem label="Payroll (no access)" icon={<LockIcon />} disabled>
          <TreeItem value="salaries" label="Salaries.xlsx" />
        </TreeItem>
        <TreeItem value="notes" label="Meeting notes.docx" />
      </TreeView>
      <p className="text-ui-sm text-fg-muted">Ask an admin for access to Payroll.</p>
    </div>
  );
}
