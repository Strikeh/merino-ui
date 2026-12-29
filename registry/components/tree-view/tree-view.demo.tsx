import { TreeItem, TreeView } from "./tree-view";

function FolderIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="round"
    >
      <path d="M1.5 4a1 1 0 0 1 1-1h3.6l1.5 1.5h5.9a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z" />
    </svg>
  );
}

function FileIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="round"
    >
      <path d="M4 1.5h5.5L12.5 4.5v10h-8.5z" />
      <path d="M9.5 1.5v3h3" />
    </svg>
  );
}

/** `open` opens Bolt as well, so a snapshot shows a second branch open. */
export function Demo({ open }: { open?: boolean }) {
  return (
    <TreeView aria-label="Documents" defaultValue="inv-0142" className="max-w-sm">
      <TreeItem label="Clients" icon={<FolderIcon />} defaultOpen>
        <TreeItem label="Acme" icon={<FolderIcon />} defaultOpen>
          <TreeItem value="inv-0142" label="INV-0142.pdf" icon={<FileIcon />} />
          <TreeItem value="inv-0139" label="INV-0139.pdf" icon={<FileIcon />} />
        </TreeItem>
        <TreeItem label="Bolt" icon={<FolderIcon />} defaultOpen={open === true}>
          <TreeItem value="quote-bolt" label="Quote renovation.pdf" icon={<FileIcon />} />
        </TreeItem>
      </TreeItem>
      <TreeItem label="Templates" icon={<FolderIcon />}>
        <TreeItem value="tpl-invoice" label="Invoice.docx" icon={<FileIcon />} />
        <TreeItem value="tpl-reminder" label="Reminder.docx" icon={<FileIcon />} />
      </TreeItem>
    </TreeView>
  );
}

export const themeProbe = {
  selector: '[data-slot="tree-view-row"][aria-current]',
  hook: "--merino-accent-subtle",
  property: "background-color",
  accent: true,
};

export const keyboardPath = [
  {
    press: "Tab",
    expectFocus: '[data-slot="tree-view-row"][aria-expanded="true"]:has-text("Clients")',
  },
  { press: "Tab", expectFocus: '[data-slot="tree-view-row"]:has-text("Acme")' },
  { press: "Tab", expectFocus: '[data-slot="tree-view-row"]:has-text("INV-0142.pdf")' },
  { press: "Tab", expectFocus: '[data-slot="tree-view-row"]:has-text("INV-0139.pdf")' },
  {
    press: "Enter",
    expectAttr: {
      selector: '[data-slot="tree-view-row"]:has-text("INV-0139.pdf")',
      name: "aria-current",
      value: "true",
    },
  },
  { press: "Tab", expectFocus: '[data-slot="tree-view-row"]:has-text("Bolt")' },
  {
    press: "Enter",
    expectAttr: {
      selector: '[data-slot="tree-view-row"]:has-text("Bolt")',
      name: "aria-expanded",
      value: "true",
    },
  },
  { press: "Tab", expectFocus: '[data-slot="tree-view-row"]:has-text("Quote renovation.pdf")' },
];
