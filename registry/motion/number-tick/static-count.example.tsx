import { NumberTick } from "./number-tick";
import "./number-tick.css";

export function Example() {
  return (
    <p className="text-xl">
      <NumberTick value={2048} /> downloads
    </p>
  );
}
