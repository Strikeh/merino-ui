import { Icon, Panel } from "../../covers/kit";
import { TreeItem, TreeView } from "./tree-view";

export function Cover() {
  return (
    <Panel className="w-[232px] p-2">
      <TreeView aria-label="Documents" defaultValue="offer">
        <TreeItem label="Harbour" icon={<Icon name="folder" />} defaultOpen>
          <TreeItem value="offer" label="Offer.pdf" icon={<Icon name="file" />} />
          <TreeItem value="brief" label="Brief.pdf" icon={<Icon name="file" />} />
        </TreeItem>
        <TreeItem label="Archive" icon={<Icon name="archive" />} />
      </TreeView>
    </Panel>
  );
}
