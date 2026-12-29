import { Fade, Panel } from "../../covers/kit";
import { Calendar } from "./calendar";

export const coverWidth = 384;

export function Cover() {
  return (
    <Fade from={72} className="h-full self-start px-8 pt-5">
      <Panel className="px-3 pt-3">
        <Calendar
          locale="en-GB"
          defaultValue="2026-12-10"
          today="2026-12-03"
          aria-label="Delivery day"
        />
      </Panel>
    </Fade>
  );
}
