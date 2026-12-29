import { StatGroup, StatItem } from "./stat";

export function MonthlyFigures() {
  return (
    <StatGroup label="This month">
      <StatItem label="Revenue" value="EUR 48,200" change="+12.4%" note="vs last month" />
      <StatItem label="Churn" value="2.1%" change="+0.6%" changeTone="danger" />
      <StatItem label="Active seats" value="312" suffix="of 400" />
    </StatGroup>
  );
}
