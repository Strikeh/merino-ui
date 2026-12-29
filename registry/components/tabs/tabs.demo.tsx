import { Tabs, TabsList, TabsPanel, TabsTab } from "./tabs";

export function Demo() {
  return (
    <div className="grid max-w-xl grid-cols-1 gap-8">
      <Tabs defaultValue="overview">
        <TabsList aria-label="Project sections" more>
          <TabsTab value="overview">Overview</TabsTab>
          <TabsTab value="activity">Activity</TabsTab>
          <TabsTab value="members">Members</TabsTab>
          <TabsTab value="billing" disabled>
            Billing
          </TabsTab>
        </TabsList>
        <TabsPanel value="overview">Twelve active projects and three drafts.</TabsPanel>
        <TabsPanel value="activity">Your team made 48 changes this week.</TabsPanel>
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
      <Tabs defaultValue="account" orientation="vertical">
        <TabsList aria-label="Account sections">
          <TabsTab value="account">Account</TabsTab>
          <TabsTab value="security">Security</TabsTab>
        </TabsList>
        <TabsPanel value="account">Name, email and language.</TabsPanel>
        <TabsPanel value="security">Password and two-step sign-in.</TabsPanel>
      </Tabs>
      <div className="w-72 max-w-full">
        <Tabs defaultValue="one" variant="pill">
          <TabsList aria-label="Workspace sections" more>
            <TabsTab value="one">Overview</TabsTab>
            <TabsTab value="two">Activity</TabsTab>
            <TabsTab value="three">Members</TabsTab>
            <TabsTab value="four">Billing</TabsTab>
            <TabsTab value="five">Audit log</TabsTab>
          </TabsList>
          <TabsPanel value="one">Everything in one place.</TabsPanel>
          <TabsPanel value="two">Recent changes.</TabsPanel>
          <TabsPanel value="three">People and roles.</TabsPanel>
          <TabsPanel value="four">Plan and invoices.</TabsPanel>
          <TabsPanel value="five">Who changed what.</TabsPanel>
        </Tabs>
      </div>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="tabs-indicator"][data-variant="line"]',
  hook: "--merino-track-on",
  property: "background-color",
  accent: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="tabs-tab"][aria-selected="true"]' },
  { press: "ArrowRight", expectFocus: '[data-slot="tabs-tab"]:nth-child(2)' },
  {
    press: "Enter",
    expectAttr: {
      selector: '[data-slot="tabs-tab"]:nth-child(2)',
      name: "aria-selected",
      value: "true",
    },
  },
  { press: "End", expectFocus: '[data-slot="tabs-tab"]:nth-child(4)' },
  { press: "Home", expectFocus: '[data-slot="tabs-tab"]:nth-child(1)' },
  { press: "Tab", expectFocus: '[data-slot="tabs-panel"]' },
];
