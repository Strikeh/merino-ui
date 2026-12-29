"use client";

import { TreeItem, TreeView } from "./tree-view";

type Values = Record<string, string | number | boolean>;

const LABEL = "Clients";

/** The one tree the settings panel changes: its first folder opens, or takes no press. */
export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  return (
    <TreeView aria-label="Documents" className="w-full max-w-xs">
      <TreeItem
        label={LABEL}
        open={values.open === true}
        onOpenChange={(open) => onChange("open", open)}
        disabled={values.disabled === true}
      >
        <TreeItem value="inv-0142" label="INV-0142.pdf" />
        <TreeItem value="inv-0139" label="INV-0139.pdf" />
      </TreeItem>
      <TreeItem label="Templates">
        <TreeItem value="tpl-invoice" label="Invoice.docx" />
      </TreeItem>
    </TreeView>
  );
}

export function snippet() {
  return { children: "…", partProps: { TreeItem: [`label="${LABEL}"`] } };
}
