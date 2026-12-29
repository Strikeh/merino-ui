import { Tabs, TabsList, TabsPanel, TabsTab } from "../tabs/tabs";
import { Indicator } from "./indicator";

export function Example() {
  return (
    <Tabs defaultValue="all" className="w-full max-w-sm">
      <TabsList aria-label="Inbox">
        <TabsTab value="all">All</TabsTab>
        <TabsTab value="mentions">
          {/* The room at the end keeps the count off the word it belongs to. */}
          <Indicator count={3} label="3 unread">
            <span className="pe-3">Mentions</span>
          </Indicator>
        </TabsTab>
        <TabsTab value="archived">Archived</TabsTab>
      </TabsList>
      <TabsPanel value="all">12 conversations.</TabsPanel>
      <TabsPanel value="mentions">3 unread messages name you.</TabsPanel>
      <TabsPanel value="archived">Nothing archived this week.</TabsPanel>
    </Tabs>
  );
}
