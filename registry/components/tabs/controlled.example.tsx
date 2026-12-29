"use client";

import { useState } from "react";
import { Tabs, TabsList, TabsPanel, TabsTab } from "./tabs";

export function Example() {
  const [value, setValue] = useState("monthly");
  return (
    <div className="grid max-w-xl gap-4">
      <Tabs value={value} onValueChange={setValue}>
        <TabsList aria-label="Billing period">
          <TabsTab value="monthly">Monthly</TabsTab>
          <TabsTab value="yearly">Yearly</TabsTab>
        </TabsList>
        <TabsPanel value="monthly">€12 per seat, billed every month.</TabsPanel>
        <TabsPanel value="yearly">€120 per seat, billed once a year.</TabsPanel>
      </Tabs>
      <button
        type="button"
        onClick={() => setValue("yearly")}
        className="w-fit rounded-button border border-(--merino-control-edge) bg-piece shadow-ui-lift px-3 py-2 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
      >
        Show yearly pricing
      </button>
    </div>
  );
}
