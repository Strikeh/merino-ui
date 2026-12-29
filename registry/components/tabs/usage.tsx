import { Tabs, TabsList, TabsPanel, TabsTab } from "./tabs";

export function ProjectTabs() {
  return (
    <Tabs defaultValue="overview">
      <TabsList aria-label="Project sections">
        <TabsTab value="overview">Overview</TabsTab>
        <TabsTab value="activity">Activity</TabsTab>
        <TabsTab value="settings">Settings</TabsTab>
      </TabsList>
      <TabsPanel value="overview">Summary of the project.</TabsPanel>
      <TabsPanel value="activity">Recent changes by your team.</TabsPanel>
      <TabsPanel value="settings">Name, members and billing.</TabsPanel>
    </Tabs>
  );
}
