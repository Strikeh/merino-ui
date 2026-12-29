import { StatItem } from "./stat";

export const coverWidth = 280;

export function Cover() {
  return (
    <StatItem
      variant="raised"
      className="w-[208px] shadow-ui-lg"
      label="Revenue this month"
      value="€48,200"
      change="+12.4%"
      note="on last month"
    />
  );
}
