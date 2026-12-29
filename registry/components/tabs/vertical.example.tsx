import { Tabs, TabsList, TabsPanel, TabsTab } from "./tabs";

export function Example() {
  return (
    <Tabs defaultValue="account" orientation="vertical" className="w-full max-w-md">
      <TabsList aria-label="Account sections">
        <TabsTab value="account">Account</TabsTab>
        <TabsTab value="security">Security</TabsTab>
      </TabsList>
      <TabsPanel value="account">Name, email and language.</TabsPanel>
      <TabsPanel value="security">Password and two-step sign-in.</TabsPanel>
    </Tabs>
  );
}
