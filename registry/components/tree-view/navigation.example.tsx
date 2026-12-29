import { TreeItem, TreeView } from "./tree-view";

export function Example() {
  return (
    <nav aria-label="Handbook" className="max-w-xs">
      <TreeView value="expenses">
        <TreeItem label="Getting started" defaultOpen>
          <TreeItem value="welcome" label="Welcome" render={<a href="#welcome" />} />
          <TreeItem value="tools" label="Tools we use" render={<a href="#tools" />} />
        </TreeItem>
        <TreeItem label="Money" defaultOpen>
          <TreeItem value="expenses" label="Expenses" render={<a href="#expenses" />} />
          <TreeItem value="travel" label="Travel" render={<a href="#travel" />} />
        </TreeItem>
        <TreeItem label="Leave">
          <TreeItem value="holidays" label="Holidays" render={<a href="#holidays" />} />
        </TreeItem>
      </TreeView>
    </nav>
  );
}
