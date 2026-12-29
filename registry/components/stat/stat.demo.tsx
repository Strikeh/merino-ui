import { useState } from "react";
import { Button } from "../button/button";
import { StatGroup, StatItem } from "./stat";

/** A figure that changes while the person watches: each press rolls its digits to the new count. */
function ActiveMembers() {
  const [members, setMembers] = useState(1284);
  return (
    <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
      <StatItem
        variant="outline"
        className="w-64"
        label="Active members"
        value={members.toLocaleString("en-US")}
        change="+1.4%"
        note="on last week"
      />
      <Button data-demo-trigger onClick={() => setMembers((count) => count + 1)}>
        Add a member
      </Button>
    </div>
  );
}

export function Demo() {
  return (
    <div className="grid gap-10">
      <StatGroup label="This month">
        <StatItem
          label="Revenue"
          value="EUR 48,200"
          change="+12.4%"
          note="vs last month"
          definition="Paid invoices this month, after refunds and before tax."
        />
        <StatItem label="Churn" value="2.1%" change="+0.6%" changeTone="danger" />
        <StatItem label="Active seats" value="312" suffix="of 400" />
      </StatGroup>
      <StatGroup label="Support this week" variant="outline">
        <StatItem label="Open tickets" value="128" change="-18%" changeTone="success" />
        <StatItem label="First reply" value="1 h 42 min" change="0%" note="vs last week" />
        <StatItem label="Satisfaction" value="94%" loading />
      </StatGroup>
      <div className="grid gap-4 md:grid-cols-2">
        <StatItem
          variant="raised"
          label="Net revenue retention"
          value="112%"
          change="+4 pts"
          note="vs last quarter"
          definition="Revenue from last year's customers today, divided by their revenue a year ago."
        />
        <StatItem
          variant="outline"
          label="Average deal"
          value="EUR 1,140"
          change="-2.3%"
          note="vs last month"
        />
      </div>
      <ActiveMembers />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="stat-change"][data-tone="success"]',
  hook: "--merino-success-text",
  property: "color",
};

export const keyboardPath = [
  {
    press: "Tab",
    expectFocus: '[data-slot="stat-definition"]',
    expectVisible: '[data-slot="stat-definition-content"]',
  },
  { press: "Escape", expectHidden: '[data-slot="stat-definition-content"]' },
];
