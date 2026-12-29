import { Tabs, TabsList, TabsPanel, TabsTab } from "./tabs";

export function Example() {
  return (
    <div className="grid w-full max-w-md gap-8">
      <Tabs defaultValue="overview">
        <TabsList aria-label="Project sections">
          <TabsTab value="overview">Overview</TabsTab>
          <TabsTab value="members">Members</TabsTab>
          <TabsTab value="billing" disabled>
            Billing
          </TabsTab>
        </TabsList>
        <TabsPanel value="overview">Twelve active projects and three drafts.</TabsPanel>
        <TabsPanel value="members">Seven people can edit this workspace.</TabsPanel>
        <TabsPanel value="billing">Billing is managed by the owner.</TabsPanel>
      </Tabs>
      <Tabs defaultValue="design" variant="pill" size="sm">
        <TabsList aria-label="Review stages">
          <TabsTab value="design">Design</TabsTab>
          <TabsTab value="build">Build</TabsTab>
          <TabsTab value="ship">Ship</TabsTab>
        </TabsList>
        <TabsPanel value="design">Agree on layout and copy.</TabsPanel>
        <TabsPanel value="build">Implement and test.</TabsPanel>
        <TabsPanel value="ship">Release to everyone.</TabsPanel>
      </Tabs>
    </div>
  );
}
