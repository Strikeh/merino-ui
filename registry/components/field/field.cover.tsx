import { Panel } from "../../covers/kit";
import { Field } from "./field";

export function Cover() {
  return (
    <Panel className="w-[288px]">
      <Field label="Studio name" description="Shown on every invoice you send.">
        <input
          defaultValue="Harbour & Co"
          className="h-8 w-full rounded-control border border-(--merino-control-edge) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-3"
        />
      </Field>
    </Panel>
  );
}
