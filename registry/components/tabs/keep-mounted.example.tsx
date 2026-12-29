import { Tabs, TabsList, TabsPanel, TabsTab } from "./tabs";

export function Example() {
  return (
    <Tabs defaultValue="profile" size="lg" className="max-w-xl">
      <TabsList aria-label="Account sections">
        <TabsTab value="profile">Profile</TabsTab>
        <TabsTab value="notes">Notes</TabsTab>
      </TabsList>
      <TabsPanel value="profile">
        <p className="text-ui-base text-fg">Amélie Dubois, Lyon.</p>
      </TabsPanel>
      <TabsPanel value="notes" keepMounted>
        <label htmlFor="account-notes" className="text-ui-sm text-fg-muted">
          Private notes
        </label>
        <textarea
          id="account-notes"
          defaultValue="Prefers invoices in euros."
          className="mt-1 block w-full rounded-control border border-(--merino-control-edge) bg-(--merino-field-bg) shadow-(--merino-field-shadow) p-2 text-ui-base text-fg"
        />
      </TabsPanel>
    </Tabs>
  );
}
