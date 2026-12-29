import { StatGroup, StatItem } from "./stat";

export function Example() {
  return (
    <StatGroup label="Retention this month" variant="outline">
      <StatItem
        label="Churn"
        value="2.1%"
        change="+0.6%"
        changeTone="danger"
        note="vs last month"
      />
      <StatItem
        label="Failed payments"
        value="37"
        change="-22%"
        changeTone="success"
        note="vs last month"
      />
    </StatGroup>
  );
}
