import { StatGroup, StatItem } from "./stat";

export function Example() {
  return (
    <div className="grid w-full max-w-2xl gap-6">
      <StatGroup label="This month">
        <StatItem label="Revenue" value="EUR 48,200" change="+12.4%" note="vs last month" />
        <StatItem label="Churn" value="2.1%" change="+0.6%" changeTone="danger" />
        <StatItem label="Active seats" value="312" suffix="of 400" />
      </StatGroup>
      <StatGroup label="Support this week" variant="outline">
        <StatItem label="Open tickets" value="128" change="-18%" changeTone="success" />
        <StatItem label="First reply" value="1 h 42 min" change="0%" note="vs last week" />
      </StatGroup>
    </div>
  );
}
