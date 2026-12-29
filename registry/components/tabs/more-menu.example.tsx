import { Tabs, TabsList, TabsPanel, TabsTab } from "./tabs";

const sections = ["Overview", "Activity", "Members", "Billing", "Integrations", "Audit log"];

export function Example() {
  return (
    <div className="w-80 max-w-full">
      <Tabs defaultValue="Overview">
        <TabsList aria-label="Workspace sections" more>
          {sections.map((name) => (
            <TabsTab key={name} value={name}>
              {name}
            </TabsTab>
          ))}
        </TabsList>
        {sections.map((name) => (
          <TabsPanel key={name} value={name}>
            {name} for the Harbour workspace.
          </TabsPanel>
        ))}
      </Tabs>
    </div>
  );
}
