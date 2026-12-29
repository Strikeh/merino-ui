import { StatGroup, StatItem } from "./stat";

export function Example() {
  return (
    <StatGroup label="This month" loading>
      <StatItem label="Revenue" value="EUR 48,200" />
      <StatItem label="Churn" value="2.1%" />
      <StatItem label="Active seats" value="312" suffix="of 400" />
    </StatGroup>
  );
}
