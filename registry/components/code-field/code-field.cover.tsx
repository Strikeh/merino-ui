import { Panel } from "../../covers/kit";
import { CodeField } from "./code-field";

export function Cover() {
  return (
    <Panel className="p-5">
      <CodeField label="Enter your code" length={6} defaultValue="4829" />
    </Panel>
  );
}
