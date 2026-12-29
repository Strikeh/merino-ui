import { Panel } from "../../covers/kit";
import { Steps } from "./steps";

export const coverWidth = 464;

export function Cover() {
  return (
    <Panel className="w-[380px] p-5">
      <Steps
        label="Workspace setup"
        current={1}
        steps={[{ label: "Account" }, { label: "Team" }, { label: "Plan" }]}
      />
    </Panel>
  );
}
