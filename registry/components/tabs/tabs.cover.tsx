import { Lines, Panel } from "../../covers/kit";
import { Tabs, TabsList, TabsPanel, TabsTab } from "./tabs";

export const drawingPart = '[role="tab"][aria-selected="true"]';

export function Cover() {
  return (
    <Panel className="w-[284px]">
      <Tabs defaultValue="overview">
        <TabsList aria-label="Project">
          <TabsTab value="overview">Overview</TabsTab>
          <TabsTab value="activity">Activity</TabsTab>
          <TabsTab value="files">Files</TabsTab>
        </TabsList>
        <TabsPanel value="overview">
          <Lines className="pt-2" widths={["96%", "88%", "52%"]} />
        </TabsPanel>
      </Tabs>
    </Panel>
  );
}
