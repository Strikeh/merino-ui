import { NumberTick } from "./number-tick";
import "./number-tick.css";

export function Visitors({ count }: { count: number }) {
  return (
    <p style={{ fontSize: "2rem" }}>
      <NumberTick value={count} /> visitors
    </p>
  );
}
