import { Icon, Panel } from "../../covers/kit";
import { TextField } from "./text-field";

export function Cover() {
  return (
    <Panel className="w-[284px]">
      <TextField
        label="Email"
        type="email"
        leading={<Icon name="mail" />}
        defaultValue="nadia@harbour.studio"
        description="We only use it to sign you in."
      />
    </Panel>
  );
}
