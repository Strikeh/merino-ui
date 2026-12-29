import { Panel } from "../../covers/kit";
import { Progress } from "./progress";

export function Cover() {
  return (
    <Panel className="grid w-[284px] gap-4">
      <Progress label="Uploading brand-film.mp4" value={68} showValue />
      <Progress label="Sending 12 files" value={100} tone="success" showValue />
    </Panel>
  );
}
