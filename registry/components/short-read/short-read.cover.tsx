import { Panel, Tall } from "../../covers/kit";
import { Read, ShortRead } from "./short-read";

export const drawingPart = '[data-slot="short-read-slider"]';

export function Cover() {
  return (
    <Tall from={70}>
      <Panel className="w-[340px] px-5 py-3">
        <ShortRead
          defaultValue={10}
          className="text-ui-base [--merino-short-read-bg:var(--merino-surface-raised)]"
        >
          <h3>Why the sky turns red</h3>
          <p>
            <Read level={1}>Sunlight loses its blue on the long way through the air.</Read>{" "}
            <Read level={3}>Near sunset it crosses almost forty times as much air.</Read>{" "}
            <Read level={1}>Clean air and high clouds give the strongest reds.</Read>{" "}
            <Read level={3}>The clouds catch the light after the ground is in shadow.</Read>
          </p>
          <p>
            <Read level={2}>Stay twenty minutes after sunset.</Read>{" "}
            <Read level={3}>Find an open view to the west.</Read>
          </p>
        </ShortRead>
      </Panel>
    </Tall>
  );
}
