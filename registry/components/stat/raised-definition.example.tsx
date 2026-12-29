import { StatItem } from "./stat";

export function Example() {
  return (
    <div className="w-full max-w-xs">
      <StatItem
        variant="raised"
        label="Active seats"
        value="312"
        suffix="of 400"
        change="+18"
        note="since 1 March"
        definition="People who signed in at least once in the last 30 days. Invited people who never signed in do not count."
      />
    </div>
  );
}
